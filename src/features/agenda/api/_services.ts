"use server";

/**
 * @deprecated Pakai `actions/getAgendas` + `services/getAgendaServices`.
 * File ini hanya re-export kompatibilitas.
 */
export { getAgendas as default, getAgendas } from "../actions/getAgendas";
export {
  getPaginationRange,
  type ProtectedAgendaItem,
  type ProtectedAgendaCounts,
  type ProtectedAgendaResult,
} from "../services/getAgendaServices";
