import React, { useState } from "react"
import { useNavigate } from "react-router-dom"
import { NBA_TEAMS } from "../teams"


const Onboarding = ({ onComplete }) => {
  const [selected, setSelected] = useState(null)
  const navigate = useNavigate()

  const handleDone = () => {
    if (selected) {
      const logo = `https://a.espncdn.com/i/teamlogos/nba/500/${selected.abbr.toLowerCase()}.png`
      localStorage.setItem("favoriteTeam", selected.name)
      localStorage.setItem("favoriteTeamLogo", logo)
    }
    localStorage.setItem("onboardingDone", "true")
    onComplete()
    navigate("/home")
  }

  return (
    <div className="onboarding-overlay">
      <div className="onboarding-box">
        <h1 className="onboarding-title">Welcome to HoopCast</h1>
        <p className="onboarding-sub">Pick your favorite team to get started</p>

        <div className="onboarding-grid">
          {NBA_TEAMS.map((team) => {
            const logo = `https://a.espncdn.com/i/teamlogos/nba/500/${team.abbr.toLowerCase()}.png`
            return (
              <button
                key={team.id}
                className={`onboarding-team ${selected?.id === team.id ? "selected" : ""}`}
                onClick={() => setSelected(team)}
              >
                <img src={logo} alt={team.name} className="onboarding-logo" />
                <span className="onboarding-name">{team.name}</span>
              </button>
            )
          })}
        </div>

        <div className="onboarding-actions">
          <button className="onboarding-btn" onClick={handleDone}>
            {selected ? `Go with ${selected.name} →` : "Skip for now →"}
          </button>
        </div>
      </div>
    </div>
  )
}

export default Onboarding
