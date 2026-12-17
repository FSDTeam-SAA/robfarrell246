import Link from "next/link";

export interface TenantMatch {
  /** Property id */
  id: string;
  title: string;
  address: string;
  capex: string;
  fitScore: number;
  imageUrl: string;
}

export function TopTenantCards({ matches, isLoading = false }: { matches: TenantMatch[]; isLoading?: boolean }) {
  return (
    <section className="flex flex-1 flex-col gap-5">
      <header className="flex items-center justify-between gap-3">
        <h3 className="text-[20px] font-semibold leading-[1.22] text-[#0F172A]">Top Tenant Properties</h3>
        <Link href="/Project" className="text-[12px] text-[#2563EB] hover:underline">
          All Reports →
        </Link>
      </header>

      {matches.length === 0 ? (
        <p className="flex flex-1 items-center justify-center rounded-[12px] border border-[#CBD5E1] bg-[#F8FAFC] px-6 py-16 text-center text-[14px] text-[#475569]">
          {isLoading ? "Loading tenant matches..." : "Run an analysis to see your best tenant matches here."}
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {matches.map((match) => (
            <Link
              key={match.id}
              href={`/Project/${match.id}`}
              className="relative flex min-w-0 flex-col overflow-hidden rounded-[12px] border border-[#CBD5E1] bg-[#F8FAFC] transition hover:border-[#2563EB]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={match.imageUrl} alt="" className="h-[180px] w-full object-cover" />
              <span className="absolute right-[11px] top-[11px] rounded-[6px] bg-[#F0F9FF] p-1 text-[12px] leading-[1.22] text-[#3157D5]">
                Fit: {match.fitScore}/100
              </span>
              <div className="flex flex-col gap-3 p-5">
                <p className="text-[12px] text-[#3157D5]">Rank #1 Match</p>
                <div>
                  <p className="truncate text-[18px] font-semibold leading-[1.22] text-[#0F172A]">{match.title}</p>
                  <p className="mt-1 line-clamp-2 text-[14px] leading-[1.22] text-[#475569]">{match.address}</p>
                </div>
                <p className="flex justify-between gap-2 border-t border-[#CBD5E1] pt-3 text-[14px] text-black">
                  Est. CapEx: <span className="font-medium">{match.capex}</span>
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
