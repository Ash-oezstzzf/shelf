import { Component, ElementRef, OnDestroy, afterNextRender, inject, output, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonButton, IonInput, IonItem, IonNote, IonSpinner, IonText } from '@ionic/angular';
import type { IScannerControls } from '@zxing/browser';
import { isValidBarcode } from '../core/product-lookup.service';
import { I18nService } from '../i18n/i18n.service';

type CameraState = 'starting' | 'scanning' | 'unavailable' | 'denied';

/**
 * Reads EAN/UPC barcodes from the camera with ZXing (Apache-2.0), in the browser and in the Android WebView.
 * Without a camera, or without permission, the code can be typed instead.
 */
@Component({
  selector: 'app-scanner',
  imports: [FormsModule, IonButton, IonInput, IonItem, IonNote, IonSpinner, IonText],
  template: `
    <div class="viewport" [class.hidden]="state() !== 'scanning' && state() !== 'starting'">
      <video #video muted playsinline [attr.aria-label]="m().scanner.preview"></video>
      <div class="frame" aria-hidden="true"></div>
    </div>
    <p class="status ion-padding-horizontal" role="status">
      @switch (state()) {
        @case ('starting') { <ion-spinner name="dots" aria-hidden="true" /> {{ m().scanner.starting }} }
        @case ('scanning') { {{ m().scanner.scanning }} }
        @case ('denied') { <ion-text color="danger">{{ m().scanner.deniedStrong }}</ion-text> {{ m().scanner.denied }} }
        @case ('unavailable') { {{ m().scanner.unavailable }} }
      }
    </p>
    <form class="ion-padding" (ngSubmit)="submitManual()">
      <ion-item>
        <ion-input
          [label]="m().scanner.label"
          labelPlacement="stacked"
          inputmode="numeric"
          autocomplete="off"
          [(ngModel)]="manual"
          name="manual"
          [errorText]="manualError()"
          [class.ion-invalid]="!!manualError()"
          [class.ion-touched]="!!manualError()"
        />
      </ion-item>
      <ion-note>{{ m().scanner.note }}</ion-note>
      <ion-button type="submit" expand="block" fill="outline">{{ m().scanner.use }}</ion-button>
    </form>
  `,
  styles: `
    .viewport { position: relative; background: #000; aspect-ratio: 4 / 3; max-height: 50vh; overflow: hidden; }
    .viewport.hidden { display: none; }
    video { width: 100%; height: 100%; object-fit: cover; }
    .frame { position: absolute; inset: 30% 12%; border: 3px solid #fff; border-radius: 12px; box-shadow: 0 0 0 999px rgb(0 0 0 / 35%); }
    .status { min-height: 3em; }
    ion-note { display: block; padding: 4px 16px 12px; color: var(--shelf-ink-2); }
  `,
})
export class ScannerComponent implements OnDestroy {
  readonly detected = output<string>();
  protected readonly m = inject(I18nService).m;
  protected readonly state = signal<CameraState>('starting');
  protected readonly manualError = signal('');
  protected manual = '';
  private readonly video = viewChild.required<ElementRef<HTMLVideoElement>>('video');
  private controls?: IScannerControls;
  private destroyed = false;

  constructor() {
    afterNextRender(() => void this.start());
  }

  private async start(): Promise<void> {
    if (!navigator.mediaDevices?.getUserMedia) {
      this.state.set('unavailable');
      return;
    }
    try {
      const [{ BrowserMultiFormatReader }, { BarcodeFormat, DecodeHintType }] = await Promise.all([
        import('@zxing/browser'),
        import('@zxing/library'),
      ]);
      const hints = new Map<number, unknown>([
        [DecodeHintType.POSSIBLE_FORMATS, [BarcodeFormat.EAN_13, BarcodeFormat.EAN_8, BarcodeFormat.UPC_A, BarcodeFormat.UPC_E]],
      ]);
      const reader = new BrowserMultiFormatReader(hints, { delayBetweenScanAttempts: 150 });
      const controls = await reader.decodeFromConstraints(
        { video: { facingMode: { ideal: 'environment' } }, audio: false },
        this.video().nativeElement,
        (result) => {
          const text = result?.getText();
          if (text && isValidBarcode(text)) this.finish(text);
        },
      );
      if (this.destroyed) {
        controls.stop();
        return;
      }
      this.controls = controls;
      this.state.set('scanning');
    } catch (err) {
      const name = (err as { name?: string })?.name;
      this.state.set(name === 'NotAllowedError' || name === 'SecurityError' ? 'denied' : 'unavailable');
    }
  }

  protected submitManual(): void {
    const code = this.manual.replace(/\s+/g, '');
    if (!isValidBarcode(code)) {
      this.manualError.set(this.m().scanner.invalid);
      return;
    }
    this.manualError.set('');
    this.finish(code);
  }

  private finish(code: string): void {
    this.stop();
    navigator.vibrate?.(60);
    this.detected.emit(code);
  }

  private stop(): void {
    this.controls?.stop();
    this.controls = undefined;
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.stop();
  }
}
