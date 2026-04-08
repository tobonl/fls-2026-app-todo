# Terraform Best Practices

## Structure
- Numbered workspace dirs encode execution order: `000_`, `100_`, `200_`, `modules/`
- Each workspace has `config/` for `.tfvars` files
- Hyphens in directory names, underscores in file names

## File Naming
Meta files are `_`-prefixed; resource files are named after their concern:

| Meta | Resource examples |
|------|------------------|
| `_backend.tf` | `vpc.tf` |
| `_providers.tf` | `cluster.tf` |
| `_variables.tf` | `security_groups.tf` |
| `_locals.tf` | `networking.tf` |
| `_outputs.tf` | `loadbalancer.tf` |
| `_remotes.tf` | `dns_public.tf` |


## Backend & Providers
- `_backend.tf` and `_providers.tf` are separate files
- Pin Terraform CLI: `required_version = "= X.Y.Z"`
- Pin providers with `=` (exact), never `~>` or `>=`
- Credentials via environment variables only; never hardcoded
- Use provider `alias` for multi-region/account

## Variables
- Every variable needs `description` and `type`
- Add `validation` for constrained inputs: enums (`contains`), CIDRs (`can(cidrhost(...))`), patterns (`can(regex(...))`), ranges, lengths
- Error messages must list valid values
- `default = null` for optional strings, not `default = ""`
- `sensitive = true` on variables holding secrets

## Locals
Every workspace defines these four in `_locals.tf`:
- `name_prefix` — built from org/env/component; used by every resource name
- `project_id` / `project_region` — derived from a provider data source, never hardcoded
- `global_tags` — `merge(var.tags, { creator = "terraform", environment = var.environment })`

Use locals for computed values and resource-group maps iterated with `for_each`.

## Outputs
- Name as `<resource_type>_<attribute>` (e.g. `vpc_id`, `cluster_name`)
- Module outputs require `description`; workspace outputs do not
- `sensitive = true` on outputs exposing secrets; prefer not outputting secrets at all
- Only output values needed by other workspaces

## Resource Naming
- Terraform label: descriptive (`vpc_hub`, `worker_nodes`), not `"this"` or `"main"`
- `name` attribute: `"${local.name_prefix}-<role>"` (hyphens)
- Tags: `merge(local.global_tags, { Name = "${local.name_prefix}-<role>" })`
- Tag keys use underscores only

## File Separation
One functional concern per file. Closely coupled locals can live in their resource file; otherwise in `_locals.tf`.

## Variables vs. Locals
`var.*` for caller-supplied and env-differing values. `local.*` for derived values, `name_prefix`, `global_tags`, constants, remote state aliases.

## Environment Differences
- Environments differ in variable values only — never in resource structure
- No `production.tf` / `staging.tf` duplicates; parameterize via `.tfvars`
- Optional resources: `count = var.enable_x ? 1 : 0`, not separate files
- One file per env: `config/<env>_<component>.tfvars`

## Remote State
- Bucket via `var.tf_state_bucket`, region via `local.project_region` — never hardcoded
- Multiple state files: `for_each = toset(var.names)`
- Alias remote outputs through locals

## Modules
```
modules/<name>/
├── README.md      # inputs, outputs, example usage
├── _inputs.tf     # variables with validation + descriptions
├── _outputs.tf    # outputs with descriptions
├── _provider.tf   # required_providers only
└── main.tf
```
- Single responsibility per module; split if managing unrelated resource types
- No hardcoded values; pass everything via variables
- Dependency injection: pass IDs as inputs, no internal cross-dependencies

## General
1. `terraform fmt` before committing
2. `terraform validate` before plan/apply
3. `tflint` + `tfsec`/`checkov` in CI
4. `for_each` over `count` for named resources
5. `depends_on` only when Terraform cannot infer the dependency
6. `timeouts` only on resources known to be slow to delete
7. `jsonencode` for complex nested JSON values
8. Comment non-obvious expressions (e.g. CIDR math), not self-evident code
