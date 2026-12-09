'use strict';
/**
 * Ancilient lead capture: Zoho Catalyst Advanced I/O function.
 * Route: POST /server/leads/lead  (called by client/js/site.js)
 * Saves each submission to the Data Store table "Leads".
 *
 * Create the table in the Catalyst console first, with these columns (all Text / Var Char):
 *   Name, Email, Organisation, Topic, RoutedTo, Message, SourcePage
 */
const express = require('express');
const catalyst = require('zcatalyst-sdk-node');

const app = express();
app.use(express.json({ limit: '20kb' }));

// Which inbox owns each topic (used for follow-up / notifications).
const ROUTES = {
  general: 'connect@ancilient.in', press: 'connect@ancilient.in',
  partnerships: 'ceo@ancilient.in', investors: 'ceo@ancilient.in',
  qhopp: 'ceo@ancilient.in', brunchy: 'ceo@ancilient.in', hoverx: 'ceo@ancilient.in',
  careers: 'careers@ancilient.in', 'customer-care': 'customer.care@ancilient.in'
};
const TOPICS = Object.keys(ROUTES);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const clean = (v, max) => String(v == null ? '' : v).replace(/[\u0000-\u001F\u007F]/g, ' ').trim().slice(0, max);

app.post('/lead', async (req, res) => {
  try {
    const b = req.body || {};
    const lead = {
      Name: clean(b.name, 120),
      Email: clean(b.email, 160).toLowerCase(),
      Organisation: clean(b.organisation, 160),
      Topic: TOPICS.includes(b.topic) ? b.topic : 'general',
      RoutedTo: '',
      Message: clean(b.message, 4000),
      SourcePage: clean(b.page, 200)
    };
    if (!lead.Name || !lead.Message || !EMAIL_RE.test(lead.Email)) {
      return res.status(400).json({ ok: false, error: 'Please provide a name, a valid email and a message.' });
    }
    lead.RoutedTo = ROUTES[lead.Topic];
    const app = catalyst.initialize(req);
    await app.datastore().table('Leads').insertRows([lead]);
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('Lead save failed', err);
    return res.status(500).json({ ok: false, error: 'Could not save your message.' });
  }
});

app.all('*', (req, res) => res.status(404).json({ ok: false, error: 'Not found' }));

module.exports = app;
