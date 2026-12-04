import { CitaResumen } from './cita.model';
import { TipoDocumento } from './comun.model';

export interface Paciente {
  id: string;
  numeroHistoria: string;
  tipoDocumento: TipoDocumento;
  documento: string;
  nombres: string | null;
  apellidos: string | null;
  telefono: string | null;
  tieneCuenta: boolean;
  dadoDeBaja: boolean;
}

export interface PacienteDetalle extends Paciente {
  alergias: string | null;
  citas: CitaResumen[];
  dadoDeBajaEn: string | null;
  /** Solo lo recibe el administrador. */
  motivoBaja: string | null;
  /** Solo puede ser cierto para el administrador: sin citas, sin planes y sin cuenta del personal. */
  eliminable: boolean;
}

export interface BajaPacienteRequest {
  motivo: string;
  /** La exige el servidor cuando quien se da de baja es el propio paciente. */
  contrasena?: string;
}

export interface PacienteUpdateRequest {
  nombres: string;
  apellidos: string;
  telefono?: string;
  alergias?: string;
}

export interface PacienteRequest {
  nombres: string;
  apellidos: string;
  tipoDocumento: TipoDocumento;
  documento: string;
  telefono?: string;
  consentimientoAceptado: boolean;
  versionConsentimiento: string;
}
