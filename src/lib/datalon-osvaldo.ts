export type DatalonDay = {
  date: string;
  minutes: number;
  projectId: string;
  note: string;
  payrollNo: string;
  doubleBooked: boolean;
};

/** Tom. Ingen lønrækker i Tveco endnu. */
export const OSVALDO_DATALON: DatalonDay[] = [];
