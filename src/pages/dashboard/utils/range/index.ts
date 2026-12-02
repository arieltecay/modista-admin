/** Query for every dashboard report: the end day is sent as its last instant so the whole day counts. */
export const toRangeParams = (startDate: string, endDate: string) => ({
  startDate,
  endDate: `${endDate}T23:59:59.999Z`,
});
