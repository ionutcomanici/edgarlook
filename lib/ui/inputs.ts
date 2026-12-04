import type { IndicatorId } from "@/lib/contract";
import type { InputId } from "@/lib/indicators/definitions";
import { VERIFIED } from "@/config/mappings";

/** Inputs each indicator reads, in display order. */
export const INPUTS_OF: Record<IndicatorId, InputId[]> = {
  capex_ocf: ["capex", "ocf"],
  debt_cash: ["debt", "cash"],
  maturities_liquidity: ["currentDebt", "cash"],
  margin_compression: ["operatingIncome", "revenue"],
};

/** Companies on which a person checked this (input, tag) pair against the filing. */
export const verifiedOn = (input: string, tag: string) => VERIFIED[input]?.[tag]?.length ?? 0;
