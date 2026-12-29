import { beforeEach, describe, expect, mock, spyOn, test } from 'bun:test';

// Dummy env and mocked mail: tests never use credentials or hit the network.
process.env.NODE_ENV = 'test';
const send = mock(() => Promise.resolve({ data: { id: 'dummy' }, error: null }));
mock.module('$app/env/private', () => ({
	RESEND_API_KEY: 're_dummy',
	CONTACT_EMAIL_RECIPIENT: 'recipient@example.test',
	CONTACT_EMAIL_SENDER: 'sender@example.test'
}));
mock.module('resend', () => ({
	Resend: class {
		emails = { send };
	}
}));

const { contactAction } = await import('../src/lib/server/contact.ts');

const valid = {
	from: 'frodo@gmail.com',
	subject: 'Hello there',
	message: 'A message long enough to pass validation'
};

const post = (fields: Record<string, string>) => {
	const body = new FormData();
	for (const [name, value] of Object.entries(fields)) body.set(name, value);

	return contactAction({ request: new Request('http://localhost/', { method: 'POST', body }) });
};

beforeEach(() => {
	send.mockClear();
	send.mockImplementation(() => Promise.resolve({ data: { id: 'dummy' }, error: null }));
});

describe('contactAction', () => {
	test('sends the trimmed submission to the dummy recipient', async () => {
		const result = await post({
			...valid,
			from: '  frodo@gmail.com  ',
			subject: '  Hello there  '
		});

		expect(result).toEqual({ success: true });
		expect(send).toHaveBeenCalledTimes(1);
		expect(send.mock.calls[0][0]).toEqual({
			from: 'Contact Form <onboarding@resend.dev>',
			to: 'recipient@example.test',
			subject: 'Hello there',
			text: `From: frodo@gmail.com\n\n${valid.message}`
		});
	});

	test('honeypot succeeds silently without sending mail', async () => {
		expect(await post({ ...valid, company: 'spambot' })).toEqual({ success: true });
		expect(send).not.toHaveBeenCalled();
	});

	test('invalid input returns flat field errors and preserves values', async () => {
		const values = { from: 'not-an-email', subject: 'x', message: 'short' };
		const result = await post(values);

		expect(result.status).toBe(400);
		expect(Object.keys(result.data.errors).sort()).toEqual(['from', 'message', 'subject']);
		expect(result.data.errors.from?.[0]).toBeString();
		expect(result.data.values).toEqual(values);
		expect(send).not.toHaveBeenCalled();
	});

	test('mail service error returns one failure with values', async () => {
		const log = spyOn(console, 'error').mockImplementation(() => {});
		send.mockImplementationOnce(() => Promise.resolve({ data: null, error: { message: 'nope' } }));

		const result = await post(valid);

		expect(result.status).toBe(500);
		expect(result.data).toEqual({ message: 'Could not send email', values: valid });
		expect(log).toHaveBeenCalledTimes(1);
		log.mockRestore();
	});

	test('thrown mail failure returns one failure with values', async () => {
		const log = spyOn(console, 'error').mockImplementation(() => {});
		send.mockImplementationOnce(() => Promise.reject(new Error('boom')));

		const result = await post(valid);

		expect(result.status).toBe(500);
		expect(result.data).toEqual({ message: 'Could not send email', values: valid });
		expect(log).toHaveBeenCalledTimes(1);
		log.mockRestore();
	});
});
