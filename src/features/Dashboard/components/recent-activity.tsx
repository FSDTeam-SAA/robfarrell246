export interface ActivityItem {
  id: string;
  title: string;
  description: string;
  timestamp: string;
}

interface RecentActivityProps {
  activities: ActivityItem[];
  isLoading?: boolean;
}

export function RecentActivity({ activities, isLoading = false }: RecentActivityProps) {
  return (
    <section className="overflow-hidden rounded-[4px] border border-[#CBD5E1] bg-white/80">
      <h3 className="border-b border-[#DDDDDE] px-[22px] py-[18px] text-[20px] font-semibold leading-[1.22] text-[#0F172A]">
        Recent Activity
      </h3>
      <div className="flex flex-col gap-4 p-5">
        {activities.length === 0 && (
          <p className="py-8 text-center text-[14px] text-[#475569]">
            {isLoading ? "Loading activity..." : "No recent activity yet."}
          </p>
        )}
        {activities.map((item) => (
          <article key={item.id} className="flex items-center gap-2 rounded-[8px] bg-[#F1F5F9] p-3">
            <div className="min-w-0 flex-1">
              <h4 className="text-[18px] font-semibold leading-[1.22] text-[#0F172A]">{item.title}</h4>
              <p className="mt-1 line-clamp-2 text-[14px] leading-[1.22] text-[#475569]">{item.description}</p>
            </div>
            <time className="whitespace-nowrap text-[14px] text-[#475569]">{item.timestamp}</time>
          </article>
        ))}
      </div>
    </section>
  );
}
