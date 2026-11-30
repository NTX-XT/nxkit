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
2. **Integrations > Xtensions**, add a new Xtension from `nxkit-share-access-connector-v1.1.json`, with the icon from this folder.
3. Create a connection with the client app's details and your **tenant location**.
4. Build the share workflow with a component workflow start, then point the Share access component's *What Share starts* properties at it.

**Region:** the definition's host is `us.nintex.io`. For a tenant in another region, change `host` in the JSON to that region's host (for example `eu.nintex.io` or `au.nintex.io`) before you import it. Only the US host has been tested.

No client ids or secrets are in this file; each tenant uses its own client app.
