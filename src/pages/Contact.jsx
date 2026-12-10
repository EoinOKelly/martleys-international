import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { A, Kicker, PageHero, usePage } from '../components.jsx';

const serviceOptions = ['Temperature-Controlled Freight', 'Bulk Haulage', 'Low Loader & Heavy Haulage', 'Secure Warehousing & Storage', 'Other enquiry'];

export default function Contact() {
  usePage('Contact Us', 'Contact Martley International Transport in Portlaoise for temperature-controlled freight, bulk haulage, low loader and heavy haulage, secure warehousing and international transport enquiries.');
  const [params] = useSearchParams();
  const suggestedService = params.get('service');
  const initialService = useMemo(() => serviceOptions.includes(suggestedService) ? suggestedService : '', [suggestedService]);
  const [service, setService] = useState(initialService);
  const [status, setStatus] = useState('');
  const [sending, setSending] = useState(false);
  useEffect(() => setService(initialService), [initialService]);

  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    if (sending || !form.reportValidity()) return;
    const values = Object.fromEntries(new FormData(form));
    if (!values.details.trim()) {
      setStatus('Please describe your transport enquiry.');
      return;
    }
    const message = [
      values.company && `Company: ${values.company}`,
      values.phone && `Phone: ${values.phone}`,
      values.collection && `Collection: ${values.collection}`,
      values.delivery && `Delivery: ${values.delivery}`,
      values.collectionDate && `Approximate collection date: ${values.collectionDate}`,
      values.details
    ].filter(Boolean).join('\n');
    setSending(true);
    setStatus('Sending your enquiry…');
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          site: 'martleys', name: values.name, email: values.email,
          subject: values.service || 'General transport enquiry', message
        })
      });
      const result = await response.json();
      if ([400, 429].includes(response.status) && typeof result.message === 'string') {
        setStatus(result.message);
        return;
      }
      if (!response.ok || !result.message) throw new Error('Send unconfirmed');
      form.reset();
      setService(initialService);
      setStatus('Thank you. Your enquiry has been sent.');
    } catch {
      setStatus('We could not confirm your enquiry was sent. Please try again or email info@martleytransport.com.');
    } finally {
      setSending(false);
    }
  }

  return <main id="main"><PageHero eyebrow="CONTACT US" lead="Contact our Portlaoise team about a load, heavy haulage job or transport quote." image="contact-hero.jpg">CONTACT<br/><em>US.</em></PageHero>
    <section className="page-section"><div className="container contact-page-grid"><div><Kicker>GET IN TOUCH</Kicker><h2>Contact us</h2><p>Tell us what you need to move, where it needs to go and when. Our team will help plan the right transport solution.</p><div className="contact-method"><span>CALL</span><a href="tel:+353578620888">+353 (0)57 862 0888</a></div><div className="contact-method"><span>EMAIL</span><a href="mailto:info@martleytransport.com">info@martleytransport.com</a></div><div className="contact-method"><span>VISIT</span><address>Dublin Road, Kilminchy<br/>Portlaoise, Co. Laois<br/>R32 CPA4, Ireland</address></div></div><div className="enquiry-panel"><div className="panel-heading"><span>TRANSPORT ENQUIRY</span><h3>Tell us about the job.</h3><p>Send your transport enquiry directly to our Portlaoise team.</p></div><form onSubmit={submit}><fieldset disabled={sending} className="enquiry-fields"><p className="field-note">Fields marked * are required. All others are optional.</p><div className="form-row"><label>Your name *<input name="name" autoComplete="name" required/></label><label>Company<input name="company" autoComplete="organization"/></label></div><div className="form-row"><label>Email address *<input name="email" type="email" autoComplete="email" required/></label><label>Phone<input name="phone" type="tel" autoComplete="tel"/></label></div><label>Service<select name="service" value={service} onChange={event => setService(event.target.value)}><option value="">Choose a service (optional)</option>{serviceOptions.map(option => <option key={option}>{option}</option>)}</select></label><div className="form-row"><label>Collection location<input name="collection" autoComplete="off"/></label><label>Delivery location<input name="delivery" autoComplete="off"/></label></div><label>Approximate collection date<input name="collectionDate" type="date"/></label><label>Tell us more *<textarea name="details" rows="5" placeholder="What needs moving? Include timing, load details or anything else helpful." required/></label><button className="button button-blue" type="submit">{sending ? 'Sending…' : 'Send enquiry'} <A /></button></fieldset><p className="form-note" role="status">{status}</p></form></div></div></section>
  </main>;
}
