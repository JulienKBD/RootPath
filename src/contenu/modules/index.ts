import { AD_3, AD_4, AD_5 } from './annuaire-attaques'
import { PEN_4, PEN_5, PEN_6, PEN_7, PEN_8, PEN_9, PEN_10 } from './exploitation'
import { AD_1, AD_2, AD_6 } from './annuaire'
import { CRY_1, CRY_2 } from './crypto'
import { DEF_1, DEF_2 } from './defense'
import type { Module } from './modele'
import { PEN_1, REP_1, VEI_1 } from './pratique'
import { REP_2, REP_3, REP_4 } from './rapport'
import { PEN_2, PEN_3 } from './reconnaissance'
import { NET_1, NET_2, NET_3, NET_4 } from './reseau'
import { SCR_1, SCR_2 } from './scripts'
import { LIN_1, LIN_2, LIN_3, WIN_1 } from './systemes'
import { WEB_1, WEB_2, WEB_3, WEB_4 } from './web'
import { WEB_10, WEB_11, WEB_12, WEB_5 } from './web-methode'

const LISTE: Module[] = [
  LIN_1,
  LIN_2,
  LIN_3,
  NET_1,
  NET_2,
  NET_3,
  NET_4,
  SCR_1,
  SCR_2,
  CRY_1,
  CRY_2,
  WIN_1,
  PEN_1,
  REP_1,
  VEI_1,
  WEB_1,
  WEB_2,
  WEB_3,
  WEB_4,
  WEB_5,
  WEB_10,
  WEB_11,
  WEB_12,
  REP_2,
  REP_3,
  REP_4,
  DEF_1,
  DEF_2,
  PEN_2,
  PEN_3,
  AD_1,
  AD_2,
  AD_6,
  PEN_4,
  PEN_5,
  PEN_6,
  PEN_7,
  PEN_8,
  PEN_9,
  PEN_10,
  AD_3,
  AD_4,
  AD_5,
]

/**
 * Les leçons écrites, par code. À n'importer que côté serveur : elles pèseraient lourd dans le navigateur.
 * Sans prototype, pour qu'une adresse comme /modules/constructor ne trouve rien.
 */
export const MODULES: Readonly<Record<string, Module | undefined>> = Object.assign(
  Object.create(null),
  Object.fromEntries(LISTE.map((module) => [module.code, module])),
)

export const aUneLecon = (code: string | null): boolean => code !== null && code in MODULES
