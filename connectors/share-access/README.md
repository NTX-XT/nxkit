# NX Kit Share Access connector

This Xtension has only the user management actions that a share-access workflow needs:

- Find users in tenant. If no user agrees with the search, the action gives an empty list, not an error.
- Get a user in tenant
- Add a Participant to the tenant
- Get a group in tenant
- Add users into group
- Delete a user from group

The connector cannot delete users or groups, change roles or create users above Participant.

## Purpose

The Share access component does not give access itself. When a person shares a page, the component starts a component workflow or an action sequence that you build. That workflow uses this connector to do these steps:

1. Find if the colleague is a user in the tenant.
2. If not, add the colleague as a Participant.
3. Add the colleague to the group of the app.

## Configure the connector

1. In Nintex Automation Cloud, create a **client app** with the authorisation code flow. Limit it to the `nc:user:manage` and `nc:group:manage` scopes. The connector signs in with this client app, so the connection cannot change workflows, instances or tasks.
2. Open **Integrations > Xtensions**. Add a new Xtension from `nxkit-share-access-connector-v1.2.json`, with the icon from this folder.
3. Create a connection with the details of the client app and your **tenant region**: `us`, `eu`, `uk`, `au` or `ca`.
4. Build the share workflow with a component workflow start, as the next section tells.
5. Set the *What Share starts* properties of the Share access component to that workflow.

## Build a safe workflow

**Warning:** Make the workflow do all the checks. Do not trust the start variables. The connection can add any person to any group in the tenant. The checks of the component (allowed domains, no share with yourself) run in the browser. A person who can open the page can start a component workflow from the developer tools of the browser, with different values.

1. **Map the level to a group in the workflow.** Keep a fixed list in the workflow, such as a branch by value or a lookup table. The list gives the level names that the workflow accepts and the group for each level. Add people only to a group from that list.
2. **Do not send a group ID from the start variables to *Add users into group*.** Put the level names in the *Level n: group id or name sent to the workflow* properties of the component. This is the simplest configuration. Then no group ID goes out of the workflow.
3. **Examine the email domain again** against your allowed domains. If the domain is not allowed, stop the workflow.
4. **Get the requester from the initiator of the workflow**, not from the *requested by* start variable. Use it for the share log and for approval or audit emails.
5. **Add an approval step** for access above read-only, if your organisation wants a person to approve.

Give the client app only the two scopes above. Then a workflow that is used incorrectly can only add Participants to groups.

## Regions

One file works in all regions. The region is a setting on the connection, not in the file. The `x-ntx-host` of the definition is `{{tenant_location}}.nintex.io`. Thus, each connection sends its calls to the host for the region that you type when you create the connection.

| Tenant region | Type | Calls go to |
| --- | --- | --- |
| United States | `us` | `us.nintex.io` |
| Europe | `eu` | `eu.nintex.io` |
| United Kingdom | `uk` | `uk.nintex.io` |
| Australia | `au` | `au.nintex.io` |
| Canada | `ca` | `ca.nintex.io` |

If you do not know the region, ask your Nintex admin. You can also find the region of the tenant in Nintex Customer Central. If the region is incorrect, all actions fail with 401 or 404 errors. To correct the region, edit the connection, not the Xtension.

**Caution:** Test one share before you show a demo outside the US region. The connector was tested end to end only on a US tenant.

The file contains no client IDs or secrets. Each tenant uses its own client app.
