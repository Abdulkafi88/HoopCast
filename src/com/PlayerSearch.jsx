import React, { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import usePageTitle from "../hooks/usePageTitle"
import { NBA_TEAMS } from "../teams"


const heightInFeet = (inches) => {
  if (!inches) return "-"
  const ft = Math.floor(inches / 12)
  const inch = inches % 12
  return `${ft}'${inch}"`
}

const PlayerSearch = () => {
  const [selectedTeam, setSelectedTeam] = useState("")
  const [roster, setRoster] = useState([])
  const [search, setSearch] = useState("")
  usePageTitle("Players")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!selectedTeam) return
    const fetchRoster = async () => {
      setLoading(true)
      setError(null)
      setRoster([])
      try {
        const res = await fetch(
          `https://site.api.espn.com/apis/site/v2/sports/basketball/nba/teams/${selectedTeam}/roster`
        )
        const data = await res.json()
        setRoster(data.athletes ?? [])
      } catch (err) {
        setError("Failed to load roster.")
      } finally {
        setLoading(false)
      }
    }
    fetchRoster()
  }, [selectedTeam])

  const filtered = roster.filter((p) =>
    p.fullName?.toLowerCase().includes(search.toLowerCase()) ||
    p.position?.displayName?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="content-holders">
      <h2 className="page-title">Player Search</h2>

      <div className="player-search-controls">
        <select
          className="team-select"
          value={selectedTeam}
          onChange={(e) => setSelectedTeam(e.target.value)}
        >
          <option value="">Select a team...</option>
          {NBA_TEAMS.map((t) => (
            <option key={t.id} value={t.id}>{t.name}</option>
          ))}
        </select>

        {roster.length > 0 && (
          <input
            className="search-input"
            type="text"
            placeholder="Search by name or position..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        )}
      </div>

      {loading && <p style={{ marginTop: "2rem", color: "#777" }}>Loading roster...</p>}
      {error && <p style={{ color: "red", marginTop: "1rem" }}>{error}</p>}

      {!loading && !selectedTeam && (
        <p style={{ color: "#777", marginTop: "2rem" }}>Select a team to see their players.</p>
      )}

      <div className="player-grid">
        {filtered.map((player) => (
          <Link
            to={`/player/${player.id}`}
            state={{ player }}
            className="player-card-link"
            key={player.id}
          >
          <div className="player-card">
            <div className="player-card-top">
              {player.headshot?.href ? (
                <img src={player.headshot.href} alt={player.fullName} className="player-card-img" />
              ) : (
                <div className="player-card-img placeholder">?</div>
              )}
              <span className="player-card-jersey">#{player.jersey}</span>
            </div>
            <div className="player-card-info">
              <h3 className="player-card-name">{player.fullName}</h3>
              <p className="player-card-pos">{player.position?.displayName ?? "-"}</p>
              <div className="player-card-stats">
                <div className="player-stat-item">
                  <span className="player-stat-val">{heightInFeet(player.height)}</span>
                  <span className="player-stat-lbl">Height</span>
                </div>
                <div className="player-stat-item">
                  <span className="player-stat-val">{player.displayWeight ?? "-"}</span>
                  <span className="player-stat-lbl">Weight</span>
                </div>
                <div className="player-stat-item">
                  <span className="player-stat-val">{player.age ?? "-"}</span>
                  <span className="player-stat-lbl">Age</span>
                </div>
                <div className="player-stat-item">
                  <span className="player-stat-val">{player.experience?.years ?? "R"}</span>
                  <span className="player-stat-lbl">Exp</span>
                </div>
              </div>
              {player.college && (
                <p className="player-college">{player.college.name}</p>
              )}
              <p className="player-card-cta">Tap for full stats →</p>
            </div>
          </div>
          </Link>
        ))}
      </div>
    </div>
  )
}

export default PlayerSearch
