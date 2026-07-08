"use client";

import { useState } from "react";

interface PillarView {
  label: string;
  hanja: string;
}

interface BasicSajuResponse {
  pillars: {
    year: PillarView;
    month: PillarView;
    day: PillarView;
    hour: PillarView | null;
  };
  interpretation: string;
  usedLlm: boolean;
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export function SajuForm() {
  const [year, setYear] = useState(1990);
  const [month, setMonth] = useState(1);
  const [day, setDay] = useState(1);
  const [hour, setHour] = useState(12);
  const [minute, setMinute] = useState(0);
  const [timeUnknown, setTimeUnknown] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<BasicSajuResponse | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch(`${API_BASE}/saju/basic`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ year, month, day, hour, minute, timeUnknown }),
      });
      if (!res.ok) {
        throw new Error(`서버 오류 (${res.status})`);
      }
      const data: BasicSajuResponse = await res.json();
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "알 수 없는 오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <form onSubmit={handleSubmit}>
        <div className="row">
          <label>
            년
            <input type="number" value={year} onChange={(e) => setYear(Number(e.target.value))} />
          </label>
          <label>
            월
            <input type="number" min={1} max={12} value={month} onChange={(e) => setMonth(Number(e.target.value))} />
          </label>
          <label>
            일
            <input type="number" min={1} max={31} value={day} onChange={(e) => setDay(Number(e.target.value))} />
          </label>
        </div>
        <div className="row">
          <label>
            시
            <input
              type="number"
              min={0}
              max={23}
              value={hour}
              disabled={timeUnknown}
              onChange={(e) => setHour(Number(e.target.value))}
            />
          </label>
          <label>
            분
            <input
              type="number"
              min={0}
              max={59}
              value={minute}
              disabled={timeUnknown}
              onChange={(e) => setMinute(Number(e.target.value))}
            />
          </label>
          <label>
            <span>&nbsp;</span>
            <span>
              <input
                type="checkbox"
                checked={timeUnknown}
                onChange={(e) => setTimeUnknown(e.target.checked)}
              />{" "}
              시간 모름
            </span>
          </label>
        </div>
        <button type="submit" disabled={loading}>
          {loading ? "계산 중..." : "사주풀이 보기"}
        </button>
      </form>

      {error && <p className="error">{error}</p>}

      {result && (
        <>
          <div className="pillars">
            {(["year", "month", "day", "hour"] as const).map((key) => {
              const pillar = result.pillars[key];
              return (
                <div className="pillar-card" key={key}>
                  <div className="name">
                    {key === "year" ? "년주" : key === "month" ? "월주" : key === "day" ? "일주" : "시주"}
                  </div>
                  <div className="label">{pillar ? pillar.label : "모름"}</div>
                  <div className="hanja">{pillar ? pillar.hanja : "-"}</div>
                </div>
              );
            })}
          </div>
          <div className="interpretation">{result.interpretation}</div>
        </>
      )}
    </>
  );
}
