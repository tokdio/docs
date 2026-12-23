GitLab has no required-check names and no reviews as the port has them. The
estate file accepts `kind = "gitlab"` with `person` or `bot-per-host` identity;
a run that names a GitLab repository is refused.

`sindri forge-check <forge> <repository> --yes-this-is-a-sandbox` runs the
forge contract against a real repository and refuses one with open pull
requests without that flag.
