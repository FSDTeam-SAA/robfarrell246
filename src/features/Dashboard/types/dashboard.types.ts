export type MetricTone = "blue" | "green" | "amber";

export interface DashboardMetric {
  title: string;
  value: string;
  tag: string;
  icon: string;
  tone: MetricTone;
  /** Real history behind the number, oldest first. */
  trend: number[];
  subtitle?: string;
  link?: { label: string; href: string };
}
