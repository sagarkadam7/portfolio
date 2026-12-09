import { Check, GitMerge, GitPullRequest } from "lucide-react";

const T = {
  k: "text-[#c792ea]",
  f: "text-[#82aaff]",
  s: "text-[#c3e88d]",
  t: "text-[#89ddff]",
  p: "text-white/80",
  c: "text-white/35",
};

const CODE = [
  [["c", "// reusable, typed, tested"]],
  [["k", "export function "], ["f", "ProfileCard"], ["p", "({ name, role }) {"]],
  [["k", "  return "], ["p", "("]],
  [["t", "    <Card "], ["f", "tone"], ["p", "="], ["s", '"light"'], ["t", ">"]],
  [["t", "      <Avatar "], ["f", "name"], ["p", "={name} "], ["t", "/>"]],
  [["t", "      <Text "], ["f", "size"], ["p", "="], ["s", '"lg"'], ["t", ">"], ["p", "{name}"], ["t", "</Text>"]],
  [["t", "      <Button "], ["f", "variant"], ["p", "="], ["s", '"solid"'], ["t", ">"], ["p", "Follow"], ["t", "</Button>"]],
  [["t", "    </Card>"]],
  [["p", "  );"]],
  [["p", "}"]],
];

export function ReactMock() {
  return (
    <div className="mock-float relative mx-auto w-full max-w-[460px]">
      <div className="overflow-hidden rounded-2xl bg-[#1d1d1f] shadow-[0_30px_60px_-20px_rgba(0,0,0,0.35)]">
        <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
          <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
          <span className="ml-3 rounded-md bg-white/10 px-2 py-0.5 font-mono text-[11px] text-white/70">ProfileCard.jsx</span>
        </div>
        <pre className="m-0 overflow-hidden px-4 py-4 font-mono text-[11.5px] leading-[1.75]">
          {CODE.map((line, i) => (
            <div key={i} className="flex">
              <span className="mr-4 w-4 select-none text-right text-white/20">{i + 1}</span>
              <span className="whitespace-pre">
                {line.map(([tone, text], j) => (
                  <span key={j} className={T[tone]}>
                    {text}
                  </span>
                ))}
              </span>
            </div>
          ))}
        </pre>
      </div>
      <div className="mock-float-b absolute -bottom-8 -right-4 w-[200px] rounded-2xl border border-black/[0.06] bg-white p-4 shadow-[0_24px_48px_-16px_rgba(0,0,0,0.25)]">
        <div className="flex items-center gap-3">
          <span className="h-9 w-9 rounded-full bg-gradient-to-br from-[#d2d2d7] to-[#86868b]" />
          <span className="grid gap-1.5">
            <span className="h-2 w-20 rounded-full bg-[#1d1d1f]" />
            <span className="h-2 w-14 rounded-full bg-black/15" />
          </span>
        </div>
        <span className="mt-4 flex h-8 items-center justify-center rounded-full bg-[#1d1d1f] text-[11px] font-medium text-white">
          Follow
        </span>
      </div>
    </div>
  );
}

// deterministic "activity" levels for the contribution grid
const GRID = Array.from({ length: 7 * 18 }, (_, i) => {
  const v = (Math.sin(i * 12.9898) * 43758.5453) % 1;
  const n = Math.abs(v);
  const week = Math.floor(i / 7);
  const boost = week > 9 ? 0.25 : 0; // busier during the programme months
  return Math.min(4, Math.floor((n + boost) * 4.4));
});
const LEVEL = ["bg-black/[0.05]", "bg-[#34c759]/25", "bg-[#34c759]/45", "bg-[#34c759]/70", "bg-[#34c759]"];

export function OpenSourceMock() {
  return (
    <div className="mock-float mx-auto grid w-full max-w-[460px] gap-3">
      <div className="rounded-2xl border border-black/[0.06] bg-white p-5 shadow-[0_24px_48px_-20px_rgba(0,0,0,0.18)]">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2 text-[12px] font-medium text-bone/60">
            <GitPullRequest className="h-4 w-4" strokeWidth={2} /> Pull request
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1d1d1f] px-2.5 py-1 text-[11px] font-medium text-white">
            <GitMerge className="h-3.5 w-3.5" strokeWidth={2} /> Merged
          </span>
        </div>
        <span className="mt-4 block h-2.5 w-4/5 rounded-full bg-[#1d1d1f]" />
        <span className="mt-2 block h-2 w-1/2 rounded-full bg-black/12" />
        <div className="mt-5 grid gap-1 rounded-xl bg-[#f5f5f7] p-3 font-mono text-[11px] leading-[1.6]">
          <span className="text-bone/40">  const nav = useNav();</span>
          <span className="text-bone/40 line-through decoration-bone/30">- if (open) setOpen(open)</span>
          <span className="rounded bg-[#34c759]/15 text-[#1f7a35]">+ if (open) setOpen(!open)</span>
          <span className="rounded bg-[#34c759]/15 text-[#1f7a35]">+ trapFocus(menuRef)</span>
        </div>
        <div className="mt-4 flex items-center gap-2 text-[12px] font-medium text-bone/60">
          <span className="grid h-4 w-4 place-items-center rounded-full bg-[#34c759] text-white">
            <Check className="h-3 w-3" strokeWidth={3} />
          </span>
          All checks passed
        </div>
      </div>
      <div className="mock-float-b rounded-2xl border border-black/[0.06] bg-white p-4 shadow-[0_24px_48px_-20px_rgba(0,0,0,0.14)]">
        <div className="grid grid-flow-col grid-rows-7 gap-[3px]">
          {GRID.map((level, i) => (
            <span key={i} className={`h-[11px] w-[11px] rounded-[3px] ${LEVEL[level]}`} />
          ))}
        </div>
      </div>
    </div>
  );
}
