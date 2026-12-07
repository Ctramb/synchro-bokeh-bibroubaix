// One-shot: dump the agenda's merged event-form schema (Step 2 source of
// truth). Not part of the sync pipeline — run once, read the output, delete
// or keep for reference. Usage: node --env-file=.env scripts/dumpSchema.js
import { OpenAgenda, createClient } from '@openagenda/api-client';

const agendaUid = Number(process.env.AGENDA_UID);
const secret = process.env.API_SECRET;

const client = createClient({ baseUrl: 'https://api.openagenda.com/v3', auth: secret });
const oa = new OpenAgenda({ client });

const schema = await oa.agendas.events.schema({ path: { agendaUid } });
console.log(JSON.stringify(schema, null, 2));
