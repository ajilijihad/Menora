import {
  BadgePercent,
  CalendarRange,
  Landmark,
  Percent,
  Receipt,
  ShoppingBag,
  TrendingDown,
  TrendingUp,
  Trophy,
  Users,
  Wallet,
} from "lucide-react";

import { AnalyticsCard } from "@/components/dashboard/analytics-card";

type ProfitKpisProps = {
  salesLabel: string;
  salesValue: string;
  salesChart: number[];
  salesTrend: string | null;
  ordersLabel: string;
  ordersValue: string;
  averageLabel: string;
  averageValue: string;
  profitLabel: string;
  profitValue: string;
  profitChart: number[];
  profitNegative: boolean;
  marginLabel: string;
  marginValue: string;
  previousLabel: string;
  previousValue: string;
  payrollLabel: string;
  payrollValue: string;
  fixedLabel: string;
  fixedValue: string;
  invoicesLabel: string;
  invoicesValue: string;
  expensesLabel: string;
  expensesValue: string;
  ratioLabel: string;
  ratioValue: string;
  bestMonthLabel: string;
  bestMonthValue: string;
  bestMonthNegative: boolean;
};

export function ProfitKpis(props: ProfitKpisProps) {
  const ProfitIcon = props.profitNegative ? TrendingDown : TrendingUp;
  const profitTone = props.profitNegative ? "#EF4444" : "#10B981";

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-flow-dense grid-cols-2 gap-3 xl:grid-cols-4">
        <AnalyticsCard
          size="hero"
          className="col-span-2"
          label={props.salesLabel}
          value={props.salesValue}
          icon={<Wallet className="size-5" />}
          tone="#10B981"
          chart={props.salesChart}
          trend={props.salesTrend}
        />
        <AnalyticsCard
          label={props.ordersLabel}
          value={props.ordersValue}
          icon={<ShoppingBag className="size-4" />}
          tone="#FF5A24"
        />
        <AnalyticsCard
          label={props.averageLabel}
          value={props.averageValue}
          icon={<Receipt className="size-4" />}
          tone="#F59E0B"
        />
        <AnalyticsCard
          size="hero"
          className="col-span-2"
          label={props.profitLabel}
          value={props.profitValue}
          valueClassName={props.profitNegative ? "text-red-600" : "text-emerald-700"}
          icon={<ProfitIcon className="size-5" />}
          tone={profitTone}
          chart={props.profitChart}
        />
        <AnalyticsCard
          label={props.marginLabel}
          value={props.marginValue}
          icon={<Percent className="size-4" />}
          tone="#3B82F6"
        />
        <AnalyticsCard
          label={props.previousLabel}
          value={props.previousValue}
          icon={<CalendarRange className="size-4" />}
          tone="#64748B"
        />
      </div>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <AnalyticsCard
          label={props.payrollLabel}
          value={props.payrollValue}
          icon={<Users className="size-4" />}
          tone="#FF5A24"
        />
        <AnalyticsCard
          label={props.fixedLabel}
          value={props.fixedValue}
          icon={<Landmark className="size-4" />}
          tone="#8B5CF6"
        />
        <AnalyticsCard
          label={props.invoicesLabel}
          value={props.invoicesValue}
          icon={<Receipt className="size-4" />}
          tone="#F59E0B"
        />
        <AnalyticsCard
          label={props.expensesLabel}
          value={props.expensesValue}
          icon={<Wallet className="size-4" />}
          tone="#EF4444"
        />
        <AnalyticsCard
          className="col-span-2 xl:col-span-1"
          label={props.ratioLabel}
          value={props.ratioValue}
          icon={<BadgePercent className="size-4" />}
          tone="#06B6D4"
        />
        <AnalyticsCard
          className="col-span-2 xl:col-span-3"
          label={props.bestMonthLabel}
          value={props.bestMonthValue}
          valueClassName={props.bestMonthNegative ? "text-red-600" : undefined}
          icon={<Trophy className="size-4" />}
          tone="#EAB308"
        />
      </div>
    </div>
  );
}
