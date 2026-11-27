export interface EndorseTranslateRequestDto {
  policyNumber: string;
  idEnvio: number;
  frecuencia: string;
  tipoEndoso: string;
  producto: string;
  plan: string;
  moneda: string;
  usuario?: string;
  fechaSolicitud?: string;
  fechaCliente?: string;
  fechaEfectiva?: string;
  [key: string]: unknown;
}

export interface DynamicDataItemDto {
  etiqueta: string;
  value: string;
}

export interface EventAppliedItemDto {
  description: string;
  orderEvent: number;
}

export interface EndorseTranslateResponseDto {
  policyNumber: string;
  idEnvio: number;
  financialPlansEntity: {
    description: string;
  };
  currency: {
    description: string;
  };
  productEntity: {
    description: string;
  };
  eventEntity: {
    description: string;
    dynamicData: DynamicDataItemDto[];
  };
  eventAppliedEntities: EventAppliedItemDto[];
  riskUnitEntities: Array<{
    insuranceObjectEntities: Array<{
      insuranceObjectNumber: string;
      coverageEntities: unknown[];
      participationEntities: unknown[];
    }>;
    plansEntity: {
      description: string;
    };
    riskUnitNumber: string;
  }>;
  participationEntities: unknown[];
}
