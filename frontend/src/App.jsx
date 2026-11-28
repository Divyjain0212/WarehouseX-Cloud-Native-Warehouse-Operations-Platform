
import { useEffect, useMemo, useState } from "react";
import {
  Bot, Activity, BatteryCharging, Wifi, WifiOff,
  Search, Bell, RefreshCw, MapPin, Zap,
  Radio, Navigation, Clock3, ArrowUpRight,
  Crosshair, ChevronRight, Package, ShieldCheck
} from "lucide-react";
import { getRobots } from "./services/api";
import "./App.css";

const ZONES = {
  "ZONE-A": { x: 20, y: 27 },
  "ZONE-B": { x: 52, y: 20 },
  "ZONE-C": { x: 79, y: 34 },
  "ZONE-D": { x: 48, y: 76 },
  "CHARGING-STATION": { x: 84, y: 78 }
};

function App() {
  const [robots, setRobots] = useState([]);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [clock, setClock] = useState(new Date());

  async function refresh() {
    try {
      const data = await getRobots();
      setRobots(data);
      setError("");
      setLastUpdated(new Date());
      setSelected(current =>
        data.find(r => r.robot_id === current?.robot_id) || data[0] || null
      );
    } catch {
      setError("Backend connection unavailable");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
    const poll = setInterval(refresh, 5000);
    const timer = setInterval(() => setClock(new Date()), 1000);

    return () => {
      clearInterval(poll);
      clearInterval(timer);
    };
  }, []);

  const stats = useMemo(() => ({
    total: robots.length,
    active: robots.filter(r => r.status === "active").length,
    idle: robots.filter(r => r.status === "idle").length,
    charging: robots.filter(r => r.status === "charging").length,
    offline: robots.filter(r => r.status === "offline").length
  }), [robots]);

  const filtered = robots.filter(r => {
    const matches = `${r.robot_id} ${r.location}`
      .toLowerCase().includes(search.toLowerCase());

    return matches && (filter === "all" || r.status === filter);
  });

  const selectedRobot = selected || robots[0];

  return (
    <div className="command-shell">

      <aside className="command-sidebar">
        <div className="brand-mark">
          <div className="brand-symbol"><Bot size={25}/></div>
          <div>
            <h2>WARE<span>FLEET</span></h2>
            <small>AUTONOMOUS SYSTEMS</small>
          </div>
        </div>

        <div className="side-caption">CONTROL CENTER</div>
        <a className="side-link active" href="#overview">
          <Activity size={18}/> Command Overview
        </a>
        <a className="side-link" href="#warehouse">
          <Crosshair size={18}/> Digital Twin
        </a>
        <a className="side-link" href="#fleet">
          <Bot size={18}/> Robot Fleet
        </a>
        <a className="side-link" href="#telemetry">
          <Radio size={18}/> Telemetry
        </a>

        <div className="sidebar-bottom">
          <div className="security-card">
            <ShieldCheck size={20}/>
            <strong>SECURITY STATUS</strong>
            <span><i/> Monitoring active</span>
          </div>
          <div className="version">WAREFLEET / BUILD 1.0.0</div>
        </div>
      </aside>

      <main className="command-main">

        <header className="command-topbar">
          <div className="top-breadcrumb">
            OPERATIONS <ChevronRight size={13}/> <strong>COMMAND CENTER</strong>
          </div>

          <div className="top-right">
            <div className="live-pill"><i/> LIVE SYSTEM</div>
            <div className="clock">
              <Clock3 size={15}/>
              {clock.toLocaleTimeString()}
            </div>
            <button className="notification-button" aria-label="Notifications">
              <Bell size={18}/>
            </button>
            <div className="operator-avatar">OP</div>
          </div>
        </header>

        <div className="command-content" id="overview">

          <section className="hero-heading">
            <div>
              <div className="overline">INTELLIGENT INTRALOGISTICS PLATFORM</div>
              <h1>Operations <span>Command Center</span></h1>
              <p>Real-time visibility into your autonomous warehouse ecosystem.</p>
            </div>

            <button className="sync-button" onClick={refresh}>
              <RefreshCw size={15}/> SYNC DATA
            </button>
          </section>

          {error && <div className="connection-error"><WifiOff size={16}/>{error}</div>}

          <section className="stats-strip">
            <Stat icon={<Bot/>} label="TOTAL FLEET" value={stats.total} color="blue"/>
            <Stat icon={<Activity/>} label="IN OPERATION" value={stats.active} color="green"/>
            <Stat icon={<BatteryCharging/>} label="CHARGING" value={stats.charging} color="amber"/>
            <Stat icon={<Clock3/>} label="IDLE" value={stats.idle} color="purple"/>
            <Stat icon={<WifiOff/>} label="OFFLINE" value={stats.offline} color="red"/>
          </section>

          <div className="workspace-grid">

            <section className="warehouse-panel" id="warehouse">
              <div className="panel-top">
                <div>
                  <div className="panel-kicker">LIVE ENVIRONMENT</div>
                  <h2>Warehouse Digital Twin</h2>
                </div>
                <div className="map-live"><i/> LIVE MAP</div>
              </div>

              <div className="warehouse-map">
                <div className="map-grid"/>
                <div className="radar-scan"/>

                <svg className="map-routes" viewBox="0 0 100 100" preserveAspectRatio="none">
                  <path d="M20 27 L52 20 L79 34 L84 78 L48 76 L20 27"
                    className="route-line"/>
                  <path d="M20 27 L48 76 M52 20 L48 76 M79 34 L48 76"
                    className="route-line secondary-route"/>
                  <path d="M20 27 L52 20 L79 34"
                    className="route-flow"/>
                </svg>

                {Object.entries(ZONES).map(([zone, point]) => (
                  <div
                    key={zone}
                    className="zone-marker"
                    style={{left: `${point.x}%`, top: `${point.y}%`}}
                  >
                    <span className="zone-dot"/>
                    <span className="zone-name">{zone}</span>
                  </div>
                ))}

                {robots.map((robot, index) => {
                  const zone = robot.location?.toUpperCase();
                  const point = ZONES[zone] || ZONES["ZONE-A"];
                  const offset = (index % 5) * 2.5;

                  return (
                    <button
                      key={robot.robot_id}
                      title={`${robot.robot_id} - ${robot.status}`}
                      className={`map-robot ${robot.status} ${
                        selectedRobot?.robot_id === robot.robot_id ? "chosen" : ""
                      }`}
                      style={{
                        left: `${Math.min(point.x + offset, 93)}%`,
                        top: `${Math.min(point.y + offset, 88)}%`,
                        animationDelay: `${index * 0.15}s`
                      }}
                      onClick={() => setSelected(robot)}
                    >
                      <Bot size={15}/>
                    </button>
                  );
                })}

                <div className="map-coordinates">X: 08.42 / Y: 19.76</div>
                <div className="map-legend">
                  <span><i className="green-dot"/> Active</span>
                  <span><i className="amber-dot"/> Charging</span>
                  <span><i className="red-dot"/> Offline</span>
                </div>
              </div>

              <div className="map-footer">
                <span><Crosshair size={14}/> WAREHOUSE FLOOR / LEVEL 01</span>
                <span>{robots.length} ROBOTS DETECTED</span>
              </div>
            </section>

            <section className="robot-inspector" id="telemetry">
              <div className="panel-kicker">ROBOT INTELLIGENCE</div>
              <h2>Fleet Inspector</h2>

              {selectedRobot ? (
                <>
                  <div className="inspector-robot">
                    <div className="robot-avatar"><Bot size={32}/></div>
                    <div>
                      <h3>{selectedRobot.robot_id}</h3>
                      <span>Autonomous Mobile Robot</span>
                    </div>
                  </div>

                  <div className="inspector-status">
                    <span className={`status-label ${selectedRobot.status}`}>
                      <i/>{selectedRobot.status}
                    </span>
                    <span className="telemetry-live"><i/> TELEMETRY</span>
                  </div>

                  <div className="battery-display">
                    <div className="battery-heading">
                      <span>BATTERY CAPACITY</span>
                      <strong>{selectedRobot.battery}%</strong>
                    </div>
                    <div className="battery-rail">
                      <div
                        className={`battery-level ${
                          selectedRobot.battery <= 20 ? "critical" : ""
                        }`}
                        style={{width: `${selectedRobot.battery}%`}}
                      />
                    </div>
                    <small>{selectedRobot.battery <= 20
                      ? "LOW BATTERY WARNING"
                      : "POWER SYSTEM NORMAL"}
                    </small>
                  </div>

                  <div className="inspector-details">
                    <div><MapPin size={16}/><span>Current Location</span><strong>{selectedRobot.location}</strong></div>
                    <div><Zap size={16}/><span>Operational State</span><strong>{selectedRobot.status}</strong></div>
                    <div><Clock3 size={16}/><span>Last Report</span><strong>{selectedRobot.last_seen
                      ? new Date(selectedRobot.last_seen).toLocaleTimeString()
                      : "Recently"}
                    </strong></div>
                  </div>
                </>
              ) : (
                <div className="no-selection">
                  <Bot size={38}/>
                  <p>{loading ? "Loading fleet..." : "Select a robot on the map or fleet table."}</p>
                </div>
              )}

              <div className="inspector-hint">
                <Crosshair size={15}/>
                SELECT A ROBOT MARKER TO INSPECT
              </div>
            </section>
          </div>

          <section className="fleet-section" id="fleet">
            <div className="fleet-header">
              <div>
                <div className="panel-kicker">FLEET MANAGEMENT</div>
                <h2>Autonomous Robot Fleet</h2>
              </div>
              <div className="fleet-total">{filtered.length} UNITS DISPLAYED</div>
            </div>

            <div className="fleet-controls">
              <div className="fleet-search">
                <Search size={16}/>
                <input
                  placeholder="Search robot or zone..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>
              <div className="fleet-filters">
                {["all", "active", "idle", "charging", "offline"].map(status => (
                  <button
                    key={status}
                    onClick={() => setFilter(status)}
                    className={filter === status ? "selected-filter" : ""}
                  >
                    {status.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            <div className="fleet-table-wrap">
              <table className="command-table">
                <thead>
                  <tr>
                    <th>ROBOT IDENTIFIER</th>
                    <th>OPERATIONAL STATUS</th>
                    <th>BATTERY</th>
                    <th>LOCATION</th>
                    <th>LAST SEEN</th>
                    <th>INSPECT</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(robot => (
                    <tr
                      key={robot.robot_id}
                      className={selectedRobot?.robot_id === robot.robot_id ? "selected-row" : ""}
                    >
                      <td><strong>{robot.robot_id}</strong></td>
                      <td><span className={`status-label ${robot.status}`}><i/>{robot.status}</span></td>
                      <td>
                        <div className="table-battery">
                          <div><span style={{width: `${robot.battery}%`}}/></div>
                          {robot.battery}%
                        </div>
                      </td>
                      <td>{robot.location}</td>
                      <td>{robot.last_seen ? new Date(robot.last_seen).toLocaleTimeString() : "Recently"}</td>
                      <td>
                        <button className="inspect-button" onClick={() => setSelected(robot)}>
                          <ArrowUpRight size={15}/>
                        </button>
                      </td>
                    </tr>
                  ))}
                  {!filtered.length && (
                    <tr><td colSpan="6" className="empty-row">No matching robots found.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <section className="analytics-grid">
            <div className="analytics-panel">
              <div className="panel-kicker">ENERGY MONITORING</div>
              <h3>Fleet Battery Overview</h3>
              <div className="battery-chart">
                {robots.slice(0, 12).map(robot => (
                  <div className="chart-column" key={robot.robot_id}>
                    <div className="chart-value">{robot.battery}%</div>
                    <div className="chart-track">
                      <div style={{height: `${robot.battery}%`}}/>
                    </div>
                    <small>{robot.robot_id.replace("ROBOT-", "#")}</small>
                  </div>
                ))}
                {!robots.length && <p className="empty-chart">Waiting for robot telemetry...</p>}
              </div>
            </div>

            <div className="analytics-panel activity-panel">
              <div className="panel-kicker">SYSTEM ACTIVITY</div>
              <h3>Latest Fleet Signals</h3>
              {robots.slice(0, 5).map(robot => (
                <div className="activity-item" key={robot.robot_id}>
                  <span className={`activity-indicator ${robot.status}`}/>
                  <div>
                    <strong>{robot.robot_id}</strong>
                    <small>{robot.status} · {robot.location}</small>
                  </div>
                  <span className="activity-arrow"><Navigation size={14}/></span>
                </div>
              ))}
              {!robots.length && <p className="empty-chart">No fleet signals received.</p>}
            </div>
          </section>

          <footer className="command-footer">
            WAREFLEET COMMAND SYSTEM <span>•</span> POWERED BY FASTAPI + POSTGRESQL
            <span className="footer-sync">{lastUpdated
              ? `LAST SYNC ${lastUpdated.toLocaleTimeString()}`
              : "CONNECTING..."}</span>
          </footer>

        </div>
      </main>
    </div>
  );
}

function Stat({icon, label, value, color}) {
  return (
    <div className={`stat-card ${color}`}>
      <div className="stat-icon">{icon}</div>
      <div className="stat-label">{label}</div>
      <div className="stat-number">{value}</div>
      <div className="stat-decoration"/>
    </div>
  );
}

export default App;
