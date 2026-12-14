import React, { useState, useEffect } from "react"
import usePageTitle from "../hooks/usePageTitle"
import { NBA_TEAMS } from "../teams"


const STAT_LABELS = ["GP", "PTS", "REB", "AST", "STL", "BLK", "MIN", "FG%", "3P%", "FT%", "TO", "PF"]

// For these stats a LOWER number is better (fewer turnovers, fewer fouls)
const LOWER_IS_BETTER = ["TO", "PF"]

const PlayerPicker = ({ label, onSelect, selected }) => {
  const [teamId, setTeamId] = useState("")
  const [roster, setRoster] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!teamId) return
    setLoading(true)
    setError(null)
    fetch(`https://site.api.espn.com/apis/site/v2/sports/basketball/nba/teams/${teamId}/roster`)
      .then((r) => r.json())
      .then((d) => setRoster(d.athletes ?? []))
      .catch(() => setError("Could not load roster. Please try again."))
      .finally(() => setLoading(false))
  }, [teamId])

  return (
    <div className="compare-picker">
      <h3 className="compare-picker-label">{label}</h3>
      <label htmlFor={`team-select-${label}`} className="sr-only">Select team for {label}</label>
      <select
        id={`team-select-${label}`}
        className="team-select"
        value={teamId}
        onChange={(e) => { setTeamId(e.target.value); onSelect(null) }}
      >
        <option value="">Select team...</option>
        {NBA_TEAMS.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
      </select>
      {loading && <p style={{ color: "#aaa", fontSize: "0.85rem" }}>Loading roster...</p>}
      {error && <p style={{ color: "#e53e3e", fontSize: "0.85rem" }}>{error}</p>}
      {!error && roster.length > 0 && (
        <>
          <label htmlFor={`player-select-${label}`} className="sr-only">Select player for {label}</label>
          <select
            id={`player-select-${label}`}
            className="team-select"
            style={{ marginTop: "0.5rem" }}
            onChange={(e) => {
              const p = roster.find((r) => r.id === e.target.value)
              onSelect(p ?? null)
            }}
          >
            <option value="">Select player...</option>
            {roster.map((p) => <option key={p.id} value={p.id}>{p.fullName}</option>)}
          </select>
        </>
      )}
      {selected && (
        <div className="compare-selected-player">
          {selected.headshot?.href && (
            <img src={selected.headshot.href} alt={selected.fullName} className="compare-headshot" />
          )}
          <div>
            <p className="compare-player-name">{selected.fullName}</p>
            <p className="compare-player-pos">{selected.position?.displayName} · #{selected.jersey}</p>
          </div>
        </div>
      )}
    </div>
  )
}

const PlayerComparison = () => {
  const [playerA, setPlayerA] = useState(null)
  const [playerB, setPlayerB] = useState(null)
  const [statsA, setStatsA] = useState(null)
  const [statsB, setStatsB] = useState(null)
  const [loading, setLoading] = useState(false)
  const [statsError, setStatsError] = useState(null)
  usePageTitle("Compare Players")

  const fetchStats = async (player, setStat) => {
    if (!player) { setStat(null); return }
    const res = await fetch(
      `https://site.web.api.espn.com/apis/common/v3/sports/basketball/nba/athletes/${player.id}/overview`
    )
    const data = await res.json()
    setStat(data.statistics ?? null)
  }

  useEffect(() => {
    setLoading(true)
    setStatsError(null)
    Promise.all([fetchStats(playerA, setStatsA), fetchStats(playerB, setStatsB)])
      .catch(() => setStatsError("Could not load player stats. Please try again."))
      .finally(() => setLoading(false))
  }, [playerA, playerB])

  const getVal = (stats, label) => {
    if (!stats) return null
    const labels = stats.labels ?? []
    const split = stats.splits?.find((s) => s.displayName === "Regular Season")
    if (!split) return null
    const idx = labels.indexOf(label)
    return idx >= 0 ? parseFloat(split.stats[idx]) : null
  }

  const canCompare = playerA && playerB && statsA && statsB

  return (
    <div className="content-holders">
      <h2 className="page-title">Player Comparison</h2>

      <div className="compare-pickers">
        <PlayerPicker label="Player 1" selected={playerA} onSelect={setPlayerA} />
        <div className="compare-vs">VS</div>
        <PlayerPicker label="Player 2" selected={playerB} onSelect={setPlayerB} />
      </div>

      {loading && <p style={{ textAlign: "center", color: "#777", marginTop: "2rem" }}>Loading stats...</p>}
      {statsError && <p style={{ textAlign: "center", color: "#e53e3e", marginTop: "2rem" }}>{statsError}</p>}

      {canCompare && !loading && !statsError && (
        <div className="compare-table-wrapper">
          <table className="compare-table">
            <thead>
              <tr>
                <th>{playerA.fullName}</th>
                <th>STAT</th>
                <th>{playerB.fullName}</th>
              </tr>
            </thead>
            <tbody>
              {STAT_LABELS.map((label) => {
                const a = getVal(statsA, label)
                const b = getVal(statsB, label)
                const lowerIsBetter = LOWER_IS_BETTER.includes(label)
                let aWins = false
                let bWins = false
                if (a !== null && b !== null) {
                  if (lowerIsBetter) {
                    if (a < b) {
                      aWins = true
                    } else if (b < a) {
                      bWins = true
                    }
                  } else {
                    if (a > b) {
                      aWins = true
                    } else if (b > a) {
                      bWins = true
                    }
                  }
                }
                return (
                  <tr key={label}>
                    <td className={aWins ? "compare-winner" : ""}>{a ?? "-"}</td>
                    <td className="compare-stat-label">{label}</td>
                    <td className={bWins ? "compare-winner" : ""}>{b ?? "-"}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {!playerA && !playerB && (
        <p style={{ textAlign: "center", color: "#777", marginTop: "3rem" }}>
          Select two players above to compare their stats.
        </p>
      )}
    </div>
  )
}

export default PlayerComparison
