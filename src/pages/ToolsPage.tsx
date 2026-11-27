import { useState } from 'react';
import { RESISTOR_COLORS, formatEngineeringUnit } from '../utils/campus';
import { PageHeader } from '../components/UiPrimitives';

export function ToolsPage() {
  // Ohm's law
  const [ov, setOv] = useState('');
  const [oi, setOi] = useState('');
  const [or, setOr] = useState('');

  // Voltage divider
  const [vin, setVin] = useState('');
  const [r1, setR1] = useState('');
  const [r2, setR2] = useState('');

  // RC low-pass cutoff
  const [rcR, setRcR] = useState('');
  const [rcC, setRcC] = useState('');

  // Resistor color bands
  const [band1, setBand1] = useState(0);
  const [band2, setBand2] = useState(0);
  const [band3, setBand3] = useState(0);

  const v = Number(ov) || 0;
  const i = Number(oi) || 0;
  const r = Number(or) || 0;
  let ohmOutput = 'Fill any two.';
  if (v && i && !r) ohmOutput = `R = ${formatEngineeringUnit(v / i, 'Ω')}`;
  else if (v && r && !i) ohmOutput = `I = ${formatEngineeringUnit(v / r, 'A')}`;
  else if (i && r && !v) ohmOutput = `V = ${formatEngineeringUnit(i * r, 'V')}`;

  const a = Number(vin);
  const b = Number(r1);
  const c = Number(r2);
  const dividerOutput =
    a && b + c ? `Vout = ${formatEngineeringUnit((a * c) / (b + c), 'V')}` : 'Vout appears here.';

  const resVal = Number(rcR);
  const capVal = Number(rcC);
  const rcOutput =
    resVal && capVal
      ? `fc = ${formatEngineeringUnit(1 / (2 * Math.PI * resVal * capVal * 1e-6), 'Hz')}`
      : 'fc appears here.';

  const resistorOhms = (band1 * 10 + band2) * 10 ** band3;

  return (
    <div>
      <PageHeader title="Engineering tools" subtitle="Quick calculators." />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        <section
          className="rounded-2xl p-4 border"
          style={{ backgroundColor: 'var(--s1)', borderColor: 'var(--bd)', boxShadow: 'var(--sh)' }}
        >
          <h2 className="font-display text-[1.15rem] font-bold mb-2">Ohm’s law</h2>
          <label htmlFor="ohm-v" className="block text-[0.82rem] mt-2.5 mb-1" style={{ color: 'var(--mu)' }}>
            Voltage (V)
          </label>
          <input
            id="ohm-v"
            type="number"
            value={ov}
            onChange={(e) => setOv(e.target.value)}
            className="w-full px-3 py-2 rounded-[10px] border tabular"
            style={{ backgroundColor: 'var(--s1)', borderColor: 'var(--bd)' }}
          />

          <label htmlFor="ohm-i" className="block text-[0.82rem] mt-2.5 mb-1" style={{ color: 'var(--mu)' }}>
            Current (A)
          </label>
          <input
            id="ohm-i"
            type="number"
            value={oi}
            onChange={(e) => setOi(e.target.value)}
            className="w-full px-3 py-2 rounded-[10px] border tabular"
            style={{ backgroundColor: 'var(--s1)', borderColor: 'var(--bd)' }}
          />

          <label htmlFor="ohm-r" className="block text-[0.82rem] mt-2.5 mb-1" style={{ color: 'var(--mu)' }}>
            Resistance (Ω)
          </label>
          <input
            id="ohm-r"
            type="number"
            value={or}
            onChange={(e) => setOr(e.target.value)}
            className="w-full px-3 py-2 rounded-[10px] border tabular"
            style={{ backgroundColor: 'var(--s1)', borderColor: 'var(--bd)' }}
          />

          <div className="font-display font-semibold text-[1.1rem] mt-3 tabular" style={{ color: 'var(--ac)' }}>
            {ohmOutput}
          </div>
        </section>

        <section
          className="rounded-2xl p-4 border"
          style={{ backgroundColor: 'var(--s1)', borderColor: 'var(--bd)', boxShadow: 'var(--sh)' }}
        >
          <h2 className="font-display text-[1.15rem] font-bold mb-2">Voltage divider</h2>
          <label htmlFor="div-vin" className="block text-[0.82rem] mt-2.5 mb-1" style={{ color: 'var(--mu)' }}>
            Vin (V)
          </label>
          <input
            id="div-vin"
            type="number"
            value={vin}
            onChange={(e) => setVin(e.target.value)}
            className="w-full px-3 py-2 rounded-[10px] border tabular"
            style={{ backgroundColor: 'var(--s1)', borderColor: 'var(--bd)' }}
          />

          <label htmlFor="div-r1" className="block text-[0.82rem] mt-2.5 mb-1" style={{ color: 'var(--mu)' }}>
            R1 (Ω)
          </label>
          <input
            id="div-r1"
            type="number"
            value={r1}
            onChange={(e) => setR1(e.target.value)}
            className="w-full px-3 py-2 rounded-[10px] border tabular"
            style={{ backgroundColor: 'var(--s1)', borderColor: 'var(--bd)' }}
          />

          <label htmlFor="div-r2" className="block text-[0.82rem] mt-2.5 mb-1" style={{ color: 'var(--mu)' }}>
            R2 (Ω)
          </label>
          <input
            id="div-r2"
            type="number"
            value={r2}
            onChange={(e) => setR2(e.target.value)}
            className="w-full px-3 py-2 rounded-[10px] border tabular"
            style={{ backgroundColor: 'var(--s1)', borderColor: 'var(--bd)' }}
          />

          <div className="font-display font-semibold text-[1.1rem] mt-3 tabular" style={{ color: 'var(--ac)' }}>
            {dividerOutput}
          </div>
        </section>

        <section
          className="rounded-2xl p-4 border"
          style={{ backgroundColor: 'var(--s1)', borderColor: 'var(--bd)', boxShadow: 'var(--sh)' }}
        >
          <h2 className="font-display text-[1.15rem] font-bold mb-2">RC low-pass cutoff</h2>
          <label htmlFor="rc-r" className="block text-[0.82rem] mt-2.5 mb-1" style={{ color: 'var(--mu)' }}>
            R (Ω)
          </label>
          <input
            id="rc-r"
            type="number"
            value={rcR}
            onChange={(e) => setRcR(e.target.value)}
            className="w-full px-3 py-2 rounded-[10px] border tabular"
            style={{ backgroundColor: 'var(--s1)', borderColor: 'var(--bd)' }}
          />

          <label htmlFor="rc-c" className="block text-[0.82rem] mt-2.5 mb-1" style={{ color: 'var(--mu)' }}>
            C (µF)
          </label>
          <input
            id="rc-c"
            type="number"
            value={rcC}
            onChange={(e) => setRcC(e.target.value)}
            className="w-full px-3 py-2 rounded-[10px] border tabular"
            style={{ backgroundColor: 'var(--s1)', borderColor: 'var(--bd)' }}
          />

          <div className="font-display font-semibold text-[1.1rem] mt-3 tabular" style={{ color: 'var(--ac)' }}>
            {rcOutput}
          </div>
        </section>

        <section
          className="rounded-2xl p-4 border"
          style={{ backgroundColor: 'var(--s1)', borderColor: 'var(--bd)', boxShadow: 'var(--sh)' }}
        >
          <h2 className="font-display text-[1.15rem] font-bold mb-3">Resistor colours (4-band)</h2>

          <div className="grid grid-cols-3 gap-2.5">
            {[
              { label: 'Band 1', value: band1, setter: setBand1 },
              { label: 'Band 2', value: band2, setter: setBand2 },
              { label: 'Multiplier', value: band3, setter: setBand3 },
            ].map((band, idx) => (
              <div key={band.label}>
                <div className="flex items-center gap-1.5 mb-1">
                  <span
                    className="w-3 h-3 rounded-sm border"
                    style={{
                      backgroundColor: RESISTOR_COLORS[band.value]?.hex,
                      borderColor: 'var(--bd)',
                    }}
                    aria-hidden="true"
                  />
                  <span className="text-[0.78rem]" style={{ color: 'var(--mu)' }}>
                    {band.label}
                  </span>
                </div>
                <select
                  aria-label={`Band ${idx + 1}`}
                  value={band.value}
                  onChange={(e) => band.setter(Number(e.target.value))}
                  className="w-full px-2.5 py-2 rounded-[10px] border capitalize"
                  style={{ backgroundColor: 'var(--s1)', borderColor: 'var(--bd)' }}
                >
                  {RESISTOR_COLORS.map((col, j) => (
                    <option key={col.name} value={j}>
                      {col.name}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>

          <div className="font-display font-semibold text-[1.1rem] mt-3 tabular" style={{ color: 'var(--ac)' }}>
            {formatEngineeringUnit(resistorOhms, 'Ω')}
          </div>
          <p className="text-[0.83rem] mt-1" style={{ color: 'var(--mu)' }}>
            Bands: digit, digit, multiplier.
          </p>
        </section>
      </div>
    </div>
  );
}
