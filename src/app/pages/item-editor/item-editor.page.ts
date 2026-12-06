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
import { addDays, daysUntil } from '../../core/dates';
import { NutriScore, Outcome } from '../../core/models';
import { PantryStore } from '../../core/pantry.store';
import { LookupResult, ProductLookupService } from '../../core/product-lookup.service';
import { NutriScoreComponent } from '../../shared/nutri-score.component';
import { ScannerComponent } from '../../shared/scanner.component';
import { I18nService } from '../../i18n/i18n.service';

/** Quick expiry choices in days; labels are `m().editor.quick` in the same order. */
const QUICK = [3, 7, 14, 30, 182];

@Component({
  selector: 'app-item-editor',
  imports: [
    ReactiveFormsModule, IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton, IonButton, IonContent, IonList,
    IonItem, IonInput, IonChip, IonIcon, IonModal, IonSpinner, IonThumbnail, ScannerComponent, NutriScoreComponent,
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
  private readonly i18n = inject(I18nService);
  protected readonly m = this.i18n.m;

  protected readonly quick = QUICK;
  protected readonly scannerOpen = signal(false);
  protected readonly lookingUp = signal(false);
  protected readonly lookupMessage = signal('');
  protected readonly imageUrl = signal<string | undefined>(undefined);
  protected readonly nutriScore = signal<NutriScore | undefined>(undefined);
  protected readonly allergens = signal<string[]>([]);
  protected readonly submitted = signal(false);
  protected readonly isEdit = computed(() => !!this.id());

  protected readonly form = inject(NonNullableFormBuilder).group({
    name: ['', [Validators.required, Validators.maxLength(80)]],
    brand: ['', Validators.maxLength(60)],
    barcode: ['', Validators.pattern(/^\d{8,14}$/)],
    quantity: [1, [Validators.required, Validators.min(1), Validators.max(999)]],
    expiry: [addDays(this.store.today(), 7), Validators.required],
  });

  private readonly expiryValue = signal('');
  protected readonly expiryHint = computed(() => {
    const v = this.expiryValue();
    return /^\d{4}-\d{2}-\d{2}$/.test(v) ? this.m().expiry(daysUntil(v, this.store.today())) : '';
  });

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
      this.nutriScore.set(item.nutriScore);
      this.allergens.set(item.allergens ?? []);
    } else if (this.scan()) {
      this.scannerOpen.set(true);
    }
    this.updateHint();
  }

  private updateHint(): void {
    this.expiryValue.set(this.form.controls.expiry.value);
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
    const e = this.m().editor.errors;
    if (c.hasError('required')) return name === 'expiry' ? e.expiryRequired : e.required;
    if (c.hasError('pattern')) return e.barcode;
    if (c.hasError('min') || c.hasError('max')) return e.range;
    if (c.hasError('maxlength')) return e.tooLong;
    return e.other;
  }

  protected async onDetected(code: string): Promise<void> {
    this.scannerOpen.set(false);
    this.form.controls.barcode.setValue(code);
    await this.lookup(code);
  }

  protected async lookup(code = this.form.controls.barcode.value): Promise<void> {
    if (!code) return;
    this.lookingUp.set(true);
    this.lookupMessage.set(this.m().editor.lookingUp);
    const result: LookupResult = await this.lookupService.lookup(code, this.i18n.lang());
    this.lookingUp.set(false);
    switch (result.kind) {
      case 'found':
        this.form.patchValue({ name: result.product.name, brand: result.product.brand ?? '' });
        this.imageUrl.set(result.product.imageUrl);
        this.nutriScore.set(result.product.nutriScore);
        this.allergens.set(result.product.allergens ?? []);
        this.lookupMessage.set(this.m().editor.found(result.product.name));
        break;
      case 'not-found':
        this.lookupMessage.set(this.m().editor.notFound);
        break;
      case 'offline':
        this.lookupMessage.set(this.m().editor.offline);
        break;
      default:
        this.lookupMessage.set(this.m().editor.lookupError);
    }
  }

  protected async save(): Promise<void> {
    this.submitted.set(true);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const data = { ...v, quantity: Number(v.quantity), imageUrl: this.imageUrl(), nutriScore: this.nutriScore(), allergens: this.allergens() };
    const id = this.id();
    if (id) await this.store.update(id, data);
    else await this.store.add(data);
    await this.toast(id ? this.m().editor.saved : this.m().editor.added(v.name.trim()));
    this.close();
  }

  protected async consume(outcome: Outcome): Promise<void> {
    const id = this.id();
    if (!id) return;
    const item = this.store.get(id);
    await this.store.consume(id, outcome);
    await this.toast(this.m().markedAs(item?.name ?? this.m().common.item, outcome));
    this.close();
  }

  protected async remove(): Promise<void> {
    const id = this.id();
    if (!id) return;
    const alert = await this.alerts.create({
      header: this.m().editor.deleteHeader,
      message: this.m().editor.deleteMessage,
      buttons: [
        { text: this.m().common.cancel, role: 'cancel' },
        { text: this.m().editor.delete, role: 'destructive' },
      ],
    });
    await alert.present();
    const { role } = await alert.onDidDismiss();
    if (role !== 'destructive') return;
    await this.store.remove(id);
    await this.toast(this.m().editor.deleted);
    this.close();
  }

  protected allergenName(key: string): string {
    return this.m().allergens[key] ?? key.replace(/-/g, ' ');
  }

  private close(): void {
    this.nav.navigateBack('/tabs/pantry');
  }

  private async toast(message: string): Promise<void> {
    const t = await this.toasts.create({ message, duration: 2500, position: 'top' });
    await t.present();
  }
}
