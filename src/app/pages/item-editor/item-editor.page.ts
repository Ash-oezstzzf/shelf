import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import {
  AlertController, IonBackButton, IonButton, IonButtons, IonChip, IonContent, IonHeader, IonIcon, IonInput, IonItem,
  IonList, IonModal, IonSpinner, IonThumbnail, IonTitle, IonToolbar, NavController,
  ToastController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { barcodeOutline, close, remove, add } from 'ionicons/icons';
import { addDays, daysUntil, expiryLabel } from '../../core/dates';
import { Outcome } from '../../core/models';
import { PantryStore } from '../../core/pantry.store';
import { LookupResult, ProductLookupService } from '../../core/product-lookup.service';
import { ScannerComponent } from '../../shared/scanner.component';

const QUICK = [
  { label: '3 days', days: 3 },
  { label: '1 week', days: 7 },
  { label: '2 weeks', days: 14 },
  { label: '1 month', days: 30 },
  { label: '6 months', days: 182 },
];

@Component({
  selector: 'app-item-editor',
  imports: [
    ReactiveFormsModule, IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton, IonButton, IonContent, IonList,
    IonItem, IonInput, IonChip, IonIcon, IonModal, IonSpinner, IonThumbnail, ScannerComponent,
  ],
  templateUrl: './item-editor.page.html',
  styleUrl: './item-editor.page.scss',
})
export class ItemEditorPage implements OnInit {
  /** Route param, bound by withComponentInputBinding. */
  readonly id = input<string>();
  /** `?scan=1` opens the scanner straight away. */
  readonly scan = input<string>();

  private readonly store = inject(PantryStore);
  private readonly lookupService = inject(ProductLookupService);
  private readonly nav = inject(NavController);
  private readonly router = inject(Router);
  private readonly alerts = inject(AlertController);
  private readonly toasts = inject(ToastController);

  protected readonly quick = QUICK;
  protected readonly scannerOpen = signal(false);
  protected readonly lookingUp = signal(false);
  protected readonly lookupMessage = signal('');
  protected readonly imageUrl = signal<string | undefined>(undefined);
  protected readonly submitted = signal(false);
  protected readonly isEdit = computed(() => !!this.id());

  protected readonly form = inject(NonNullableFormBuilder).group({
    name: ['', [Validators.required, Validators.maxLength(80)]],
    brand: ['', Validators.maxLength(60)],
    barcode: ['', Validators.pattern(/^\d{8,14}$/)],
    quantity: [1, [Validators.required, Validators.min(1), Validators.max(999)]],
    expiry: [addDays(this.store.today(), 7), Validators.required],
  });

  protected readonly expiryHint = signal('');

  constructor() {
    addIcons({ barcodeOutline, close, remove, add });
    this.form.controls.expiry.valueChanges.subscribe(() => this.updateHint());
  }

  ngOnInit(): void {
    const id = this.id();
    if (id) {
      const item = this.store.get(id);
      if (!item) {
        void this.router.navigateByUrl('/tabs/pantry', { replaceUrl: true });
        return;
      }
      this.form.setValue({
        name: item.name,
        brand: item.brand ?? '',
        barcode: item.barcode ?? '',
        quantity: item.quantity,
        expiry: item.expiry,
      });
      this.imageUrl.set(item.imageUrl);
    } else if (this.scan()) {
      this.scannerOpen.set(true);
    }
    this.updateHint();
  }

  private updateHint(): void {
    const v = this.form.controls.expiry.value;
    this.expiryHint.set(/^\d{4}-\d{2}-\d{2}$/.test(v) ? expiryLabel(daysUntil(v, this.store.today())) : '');
  }

  protected setExpiryIn(days: number): void {
    this.form.controls.expiry.setValue(addDays(this.store.today(), days));
  }

  protected step(delta: number): void {
    const q = this.form.controls.quantity;
    q.setValue(Math.min(999, Math.max(1, Number(q.value || 1) + delta)));
  }

  protected error(name: 'name' | 'brand' | 'barcode' | 'quantity' | 'expiry'): string {
    const c = this.form.controls[name];
    if (!(c.invalid && (c.touched || this.submitted()))) return '';
    if (c.hasError('required')) return name === 'expiry' ? 'Choose an expiry date.' : 'This is required.';
    if (c.hasError('pattern')) return 'A barcode has 8 to 14 digits.';
    if (c.hasError('min') || c.hasError('max')) return 'Enter a number from 1 to 999.';
    if (c.hasError('maxlength')) return 'That is too long.';
    return 'Check this field.';
  }

  protected async onDetected(code: string): Promise<void> {
    this.scannerOpen.set(false);
    this.form.controls.barcode.setValue(code);
    await this.lookup(code);
  }

  protected async lookup(code = this.form.controls.barcode.value): Promise<void> {
    if (!code) return;
    this.lookingUp.set(true);
    this.lookupMessage.set('Looking up the product…');
    const result: LookupResult = await this.lookupService.lookup(code);
    this.lookingUp.set(false);
    switch (result.kind) {
      case 'found':
        this.form.patchValue({ name: result.product.name, brand: result.product.brand ?? '' });
        this.imageUrl.set(result.product.imageUrl);
        this.lookupMessage.set(`Found “${result.product.name}”. Check the details and set the expiry date.`);
        break;
      case 'not-found':
        this.lookupMessage.set('This product is not in Open Food Facts yet. Type the name yourself.');
        break;
      case 'offline':
        this.lookupMessage.set('You are offline, so the product name could not be looked up. Type it yourself.');
        break;
      default:
        this.lookupMessage.set('The product lookup did not work just now. Type the name yourself.');
    }
  }

  protected async save(): Promise<void> {
    this.submitted.set(true);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const data = { ...v, quantity: Number(v.quantity), imageUrl: this.imageUrl() };
    const id = this.id();
    if (id) await this.store.update(id, data);
    else await this.store.add(data);
    await this.toast(id ? 'Changes saved.' : `${v.name.trim()} added to your shelf.`);
    this.close();
  }

  protected async consume(outcome: Outcome): Promise<void> {
    const id = this.id();
    if (!id) return;
    const item = this.store.get(id);
    await this.store.consume(id, outcome);
    await this.toast(`${item?.name ?? 'Item'} marked as ${outcome}.`);
    this.close();
  }

  protected async remove(): Promise<void> {
    const id = this.id();
    if (!id) return;
    const alert = await this.alerts.create({
      header: 'Delete this item?',
      message: 'It will not count as used or wasted.',
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        { text: 'Delete', role: 'destructive' },
      ],
    });
    await alert.present();
    const { role } = await alert.onDidDismiss();
    if (role !== 'destructive') return;
    await this.store.remove(id);
    await this.toast('Item deleted.');
    this.close();
  }

  private close(): void {
    this.nav.navigateBack('/tabs/pantry');
  }

  private async toast(message: string): Promise<void> {
    const t = await this.toasts.create({ message, duration: 2500, position: 'top' });
    await t.present();
  }
}
