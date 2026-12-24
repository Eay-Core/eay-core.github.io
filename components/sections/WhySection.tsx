import { COMPARISON_ROWS } from '@/lib/content';

const PILLARS = [
  {
    title: 'No single point of failure',
    body: 'When an account hits a rate limit or runs out of quota, the next request moves to another healthy account.',
  },
  {
    title: 'Your keys stay on your machine',
    body: 'Accounts and API keys are encrypted on disk with AES-256-GCM. Nothing passes through a third-party cloud proxy.',
  },
  {
    title: 'No new SDK to learn',
    body: 'It speaks OpenAI Chat Completions, OpenAI Responses and Anthropic Messages, so your clients only change one base URL.',
  },
];

export function WhySection() {
  return (
    <section id="why" className="section">
      <div className="grid gap-14 lg:grid-cols-2 lg:gap-20">
        <h2 className="section-title">Own your AI stack.</h2>
        <dl className="divide-y divide-line">
          {PILLARS.map((pillar) => (
            <div key={pillar.title} className="py-7 first:pt-2">
              <dt className="text-lg font-medium tracking-[-0.01em]">{pillar.title}</dt>
              <dd className="mt-2 max-w-[54ch] leading-relaxed text-muted">{pillar.body}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="mt-20 overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse text-left text-[15px]">
          <thead>
            <tr className="text-sm text-faint">
              <th className="w-[150px] pb-4 pr-6 font-normal sm:w-auto">
                <span className="sr-only">Capability</span>
              </th>
              <th className="pb-4 pr-6 font-normal text-ink">eay-core</th>
              <th className="pb-4 pr-6 font-normal">Direct vendor</th>
              <th className="pb-4 font-normal">Cloud proxy</th>
            </tr>
          </thead>
          <tbody>
            {COMPARISON_ROWS.map((row) => (
              <tr key={row.feature} className="border-t border-line">
                <th scope="row" className="py-5 pr-6 font-normal text-ink">
                  {row.feature}
                </th>
                <td className="py-5 pr-6 font-medium text-ink">{row.eayCore}</td>
                <td className="py-5 pr-6 text-faint">{row.direct}</td>
                <td className="py-5 text-faint">{row.cloudProxy}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
