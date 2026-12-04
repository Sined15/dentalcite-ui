import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { mensajeDeError } from '../../core/http/api-error';
import { PacienteService } from '../../services/paciente.service';

export interface BajaPacienteDatos {
  fichaId: string;
  /** Cierto cuando es el propio paciente: habla en segunda persona y pide la contraseña. */
  esElTitular: boolean;
  /** Vacío para el titular, que no necesita que le digan a quién da de baja. */
  nombre?: string;
}

@Component({
  selector: 'app-baja-paciente-dialogo',
  imports: [
    FormsModule,
    MatButtonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
  ],
  template: `
    <h2 mat-dialog-title>{{ datos.esElTitular ? 'Dar de baja mi cuenta' : 'Dar de baja al paciente' }}</h2>
    <mat-dialog-content>
      @if (datos.nombre) {
        <p class="dc-resumen">
          <mat-icon aria-hidden="true">person</mat-icon>
          <span><strong>{{ datos.nombre }}</strong></span>
        </p>
      }

      <p class="dc-aviso dc-aviso--advertencia">
        <mat-icon aria-hidden="true">warning</mat-icon>
        <span>
          @if (datos.esElTitular) {
            Se cancelarán tus citas pendientes, se suspenderán tus planes y no podrás iniciar
            sesión. Tu historia clínica se conserva, y solo la clínica puede reactivar tu cuenta.
          } @else {
            Se cancelarán sus citas pendientes, se suspenderán sus planes y no podrá iniciar sesión.
            La historia clínica se conserva. Al reactivarlo no se recuperan ni las citas ni los planes.
          }
        </span>
      </p>

      <mat-form-field appearance="outline" class="campo">
        <mat-label>Motivo de la baja</mat-label>
        <textarea
          matInput
          rows="3"
          maxlength="300"
          required
          [(ngModel)]="motivo"
          name="motivo"
          [disabled]="enviando()"
        ></textarea>
      </mat-form-field>

      @if (datos.esElTitular) {
        <mat-form-field appearance="outline" class="campo">
          <mat-label>Tu contraseña</mat-label>
          <input
            matInput
            type="password"
            autocomplete="current-password"
            required
            [(ngModel)]="contrasena"
            name="contrasena"
            [disabled]="enviando()"
          />
          <mat-hint>La pedimos para confirmar que eres tú.</mat-hint>
        </mat-form-field>
      }

      @if (error(); as mensaje) {
        <p class="error" role="alert">{{ mensaje }}</p>
      }
    </mat-dialog-content>

    <mat-dialog-actions align="end">
      <button mat-button type="button" [disabled]="enviando()" (click)="cerrar()">Volver</button>
      <button
        mat-flat-button
        color="warn"
        type="button"
        [disabled]="!listo() || enviando()"
        (click)="confirmar()"
      >
        Dar de baja
      </button>
    </mat-dialog-actions>
  `,
  styles: `
    .campo {
      width: 100%;
      margin-top: var(--space-3);
    }
    .error {
      color: var(--danger-ink);
      font-size: 0.875rem;
      margin: 0.75rem 0 0;
    }
  `,
})
export class BajaPacienteDialogo {
  private readonly servicio = inject(PacienteService);
  private readonly dialogRef = inject<MatDialogRef<BajaPacienteDialogo, boolean>>(MatDialogRef);
  protected readonly datos = inject<BajaPacienteDatos>(MAT_DIALOG_DATA);

  protected motivo = '';
  protected contrasena = '';
  protected readonly enviando = signal(false);
  protected readonly error = signal<string | null>(null);

  protected listo(): boolean {
    return !!this.motivo.trim() && (!this.datos.esElTitular || !!this.contrasena);
  }

  protected cerrar(): void {
    this.dialogRef.close(false);
  }

  protected confirmar(): void {
    if (!this.listo() || this.enviando()) {
      return;
    }
    this.enviando.set(true);
    this.error.set(null);

    this.servicio
      .darDeBaja(this.datos.fichaId, {
        motivo: this.motivo.trim(),
        contrasena: this.datos.esElTitular ? this.contrasena : undefined,
      })
      .subscribe({
        next: () => {
          this.enviando.set(false);
          this.dialogRef.close(true);
        },
        error: (err: unknown) => {
          this.error.set(mensajeDeError(err));
          this.enviando.set(false);
        },
      });
  }
}
