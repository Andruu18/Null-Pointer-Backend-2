type Schedule = {
    times?: string[];
    days?: number[];
    startDate?: Date;
    endDate?: Date;
};
const list = (values: (string | number)[]) => [...values].sort().join();
const scheduleChanged = (current: Schedule, next: Schedule) =>
    (next.times !== undefined && list(next.times) !== list(current.times ?? [])) ||
    (next.days !== undefined && list(next.days) !== list(current.days ?? [])) ||
    (next.startDate !== undefined && next.startDate.getTime() !== current.startDate?.getTime()) ||
    (next.endDate !== undefined && next.endDate.getTime() !== current.endDate?.getTime());

export { scheduleChanged };