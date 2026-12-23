const T = {
  k: "text-[#c792ea]",
  f: "text-[#82aaff]",
  s: "text-[#c3e88d]",
  t: "text-[#89ddff]",
  p: "text-white/80",
  c: "text-white/35",
};

const CODE = [
  [["c", "// one card, used on every screen"]],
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

export default function ReactMock() {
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
