import { Settings } from "../types";

export function getFirmName(settings: Settings) {
  return settings.firm_name;
}

export function getFirmGstin(settings: Settings) {
  return settings.firm_gstin;
}

export function getFirmAddress(settings: Settings) {
  return settings.firm_address;
}
