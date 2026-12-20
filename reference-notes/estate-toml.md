Location: `~/.config/sindri/estate.toml`. It holds **no secret**; credentials are
named by file. The part under `[this]` names the machine and is left out when a
host compares its estate with the controller's.

A `bot-per-host` forge with a host that has no bot is an error. A `person` forge
cannot be the home forge.

A command that needs a value the file lacks stops before acting, names the
missing key and says which `sindri setup` step sets it.
