GitLab serves no `protection` or `reviews` as the port has them, and the
estate file refuses `kind = "gitlab"`.

`sindri forge-check <forge> <repository> --yes-this-is-a-sandbox` runs the
forge contract against a real repository and refuses one with open pull
requests without that flag.
