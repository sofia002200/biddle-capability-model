export function WarningBanner() {
  return (
    <div className="warning">
      <div className="label-eyebrow mb-1.5">Methodological notice</div>
      <div>
        Default values for k₁..k₉ are{" "}
        <span className="italic">illustrative placeholders</span>, not
        Biddle&rsquo;s calibrated values. Replace with the figures from
        Table A.1 of Biddle (2004) before drawing any substantive
        conclusions from simulation output.
      </div>
    </div>
  );
}
