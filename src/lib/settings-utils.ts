import { Settings } from "../types";

export function getFirmName(settings: Settings) {
  return settings.firmName;
}

export function getFirmGstin(settings: Settings) {
  return settings.firmGstin;
}

export function getFirmAddress(settings: Settings) {
  return settings.firmAddress;
}
