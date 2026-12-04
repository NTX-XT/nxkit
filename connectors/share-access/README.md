# NX Kit Share Access connector

An Xtension with only the user management actions a share-access workflow needs:

- Find users in tenant (returns an empty list, not an error, when nobody matches)
- Get a user in tenant
- Add a Participant to the tenant
- Get a group in tenant
- Add users into group
- Delete a user from group

It can't delete users or groups, change roles, or create anything above Participant.

## Why it exists

The Share access component never grants access itself. When someone shares a page, it starts a component workflow (or an action sequence) that you build. That workflow uses this connector to check whether the colleague already exists, add them as a Participant if not, and put them in the app's group.

## Set it up

1. In Nintex Automation Cloud, create a **client app** (authorisation code flow) limited to the `nc:user:manage` and `nc:group:manage` scopes. The connector signs in with it, so the connection can't touch workflows, instances or tasks.
2. **Integrations > Xtensions**, add a new Xtension from `nxkit-share-access-connector-v1.2.json`, with the icon from this folder.
3. Create a connection with the client app's details and your **tenant region**: `us`, `eu`, `uk`, `au` or `ca`.
4. Build the share workflow with a component workflow start, then point the Share access component's *What Share starts* properties at it. Build it as the next section says.

## Build the workflow so it can't be misused

The connection can add anyone to any group in the tenant. The component's checks (allowed domains, no sharing with yourself) run in the browser, and anyone who can open the page can start a component workflow from the browser's developer tools with values of their own. So treat every start variable as untrusted, and make the workflow do the checking:

1. **Map the level to a group yourself.** Keep a fixed list in the workflow (a branch by value, or a lookup table) of the level names it will accept and the group each one means, and only ever add people to a group from that list. Never pass a group id from the start variables straight to *Add users into group*. The simplest set-up: put the level names in the component's *Level n: group id or name sent to the workflow* properties too, so no group id leaves the workflow.
2. **Check the email domain again** against your allowed domains, and stop if it doesn't match.
3. **Take the requester from the workflow's initiator**, not from the *requested by* start variable, for the share log and any approval or audit email.
4. **Add an approval step** for anything above read-only access, if your organisation wants a person in the loop.

The connection is also why the client app should have only the two scopes above: even a misused workflow can then only add Participants to groups, nothing more.

## Regions

One file works in every region. The region is a setting on the connection, not in the file: the definition's `x-ntx-host` is `{{tenant_location}}.nintex.io`, so each connection sends its calls to the host for the region you type when you create it.

| Tenant region | Type | Calls go to |
| --- | --- | --- |
| United States | `us` | `us.nintex.io` |
| Europe | `eu` | `eu.nintex.io` |
| United Kingdom | `uk` | `uk.nintex.io` |
| Australia | `au` | `au.nintex.io` |
| Canada | `ca` | `ca.nintex.io` |

If you're not sure of the region, ask your Nintex admin or check the tenant's region in Nintex Customer Central. A wrong region shows up as 401 or 404 errors from every action; fix it by editing the connection, not the Xtension.

Tested on a US tenant. Other regions use the same mechanism but haven't been run end to end yet, so try one share before you demo it.

No client ids or secrets are in this file; each tenant uses its own client app.
