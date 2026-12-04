import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { environment } from '../../../environments/environment';
import { BajaPacienteDatos, BajaPacienteDialogo } from './baja-paciente-dialogo';

const URL = `${environment.apiUrl}/api/v1/pacientes/fic-1/baja`;

interface Interno {
  motivo: string;
  contrasena: string;
  listo: () => boolean;
  confirmar: () => void;
  error: () => string | null;
}

describe('BajaPacienteDialogo', () => {
  let fixture: ComponentFixture<BajaPacienteDialogo>;
  let httpMock: HttpTestingController;
  let componente: Interno;
  const cerrar = vi.fn();

  function montar(datos: BajaPacienteDatos): void {
    cerrar.mockClear();
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [BajaPacienteDialogo],
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: MAT_DIALOG_DATA, useValue: datos },
        { provide: MatDialogRef, useValue: { close: cerrar } },
      ],
    });
    httpMock = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(BajaPacienteDialogo);
    componente = fixture.componentInstance as unknown as Interno;
  }

  beforeEach(() => montar({ fichaId: 'fic-1', esElTitular: true }));

  it('el titular necesita motivo y contrasena', () => {
    expect(componente.listo()).toBe(false);

    componente.motivo = 'Me mudo';
    expect(componente.listo()).toBe(false);

    componente.contrasena = 'clave';
    expect(componente.listo()).toBe(true);
  });

  it('el administrador solo necesita el motivo, y no manda contrasena', () => {
    montar({ fichaId: 'fic-1', esElTitular: false, nombre: 'Huaman, Rosa' });
    componente.motivo = '  Alta duplicada ';
    expect(componente.listo()).toBe(true);

    componente.confirmar();

    const req = httpMock.expectOne(URL);
    expect(req.request.body).toEqual({ motivo: 'Alta duplicada', contrasena: undefined });
    req.flush(null, { status: 204, statusText: 'No Content' });
    expect(cerrar).toHaveBeenCalledWith(true);
  });

  it('con la contrasena incorrecta muestra el motivo y no cierra', () => {
    componente.motivo = 'Me mudo';
    componente.contrasena = 'otra';

    componente.confirmar();
    httpMock
      .expectOne(URL)
      .flush({ message: 'La contraseña es incorrecta.' }, { status: 400, statusText: 'Bad Request' });

    expect(cerrar).not.toHaveBeenCalled();
    expect(componente.error()).toContain('contraseña');
  });
});
