'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Icon from '../../../../components/icons.js';
import { useApi, api, toast, ErrorBox, PageHead, Spinner, Avatar } from '../../../../components/ui.js';
import EmotradexLoader from '../../../../components/EmotradexLoader.js';
import { nicePhone } from '../../../../lib/format.js';
import { ROBOT_META } from '../../../../lib/catalog.js';
import useIsMobile from '../../../../components/useIsMobile.js';
import AccountProfileMobile from '../../../../components/mobile/AccountProfileMobile.js';


const BTN_BASE = `relative overflow-hidden inline-flex items-center justify-center gap-[7px] h-[42px] px-[18px] rounded-full border border-line bg-[color:color-mix(in_srgb,var(--surface,#fff)_86%,transparent)] text-ink text-[13.5px] font-[680] tracking-[-.005em] cursor-pointer whitespace-nowrap [transition:transform_.16s_ease,box-shadow_.2s_ease,background_.2s_ease,border-color_.2s_ease,opacity_.2s_ease] hover:[transform:translateY(-1px)] hover:border-[color-mix(in_srgb,var(--ap-ink)_22%,transparent)] active:[transform:scale(.97)] disabled:opacity-[.52] disabled:cursor-not-allowed disabled:[transform:none]! [&[aria-disabled=true]]:opacity-[.52] [&[aria-disabled=true]]:cursor-not-allowed [&[aria-disabled=true]]:[transform:none]!`;
const BTN_SM = `h-[34px]! px-[13px]! text-[12.5px]! gap-[5px]!`;
const BTN_PRIMARY = `${BTN_BASE} text-[#1A110B]! dark:text-[#150D09]! [background:var(--ap-grad)]! [border-color:transparent]! shadow-[0_12px_24px_-12px_rgba(220,137,107,.8),inset_0_1px_0_rgba(255,255,255,.35)]! hover:shadow-[0_16px_28px_-12px_rgba(220,137,107,.9),inset_0_1px_0_rgba(255,255,255,.45)]!`;
const BTN_SOFT = `${BTN_BASE} text-[color:var(--ap-violet)]! dark:text-[#ECD4C8]! bg-[var(--ap-violet-soft)]! [border-color:transparent]!`;
const BTN_SOFT_SM = `${BTN_SOFT} ${BTN_SM}`;
const BTN_GHOST = `${BTN_BASE} bg-transparent!`;
const BTN_GHOST_SM = `${BTN_GHOST} ${BTN_SM}`;

const CHIP = `inline-flex items-center gap-[5px] h-[24px] px-[9px] rounded-full text-[11px] font-[700] tracking-[.01em] whitespace-nowrap border border-transparent`;
const CHIP_DOT = `before:content-[''] before:w-[6px] before:h-[6px] before:rounded-full before:bg-current`;
const CHIP_SLATE = `${CHIP} bg-[var(--ap-slate-soft)] text-muted`;
const CHIP_OK = `${CHIP} bg-[var(--ap-green-soft)] text-[color:var(--ap-green)]`;
const CHIP_WARN = `${CHIP} bg-[var(--ap-gold-soft)] text-[color:var(--ap-gold)]`;

const CARD = `relative bg-[var(--ap-card-bg)] border border-line rounded-[var(--ap-r)] shadow-sm [transition:box-shadow_.22s_ease]`;
const CARD_LG = `${CARD} p-[24px] max-[560px]:p-[16px]`;
const CARD_TINT = `${CARD_LG} bg-[linear-gradient(145deg,color-mix(in_srgb,var(--ap-violet)_8%,var(--surface,#fff)),color-mix(in_srgb,var(--ap-cyan)_7%,var(--surface,#fff)))]`;
const CARD_H = `flex items-center justify-between gap-[10px] mb-[14px] [&_h3]:text-[15.5px] [&_h3]:font-[720] [&_h3]:tracking-[-.02em] [&_h3]:flex [&_h3]:items-center [&_h3]:gap-[7px] [&_h3_svg]:text-[color:var(--ap-violet)] [&_small]:text-[11.5px] [&_small]:text-muted [&_small]:font-[550]`;
const BANNER = `flex items-start gap-[10px] p-[12px_14px] rounded-[15px] text-[12.5px] font-[550] leading-[1.5] border [animation:ap-fade-in_.25s_ease_both] [&_svg]:flex-none [&_svg]:mt-px`;
const BANNER_INFO = `${BANNER} bg-[var(--ap-sky-soft)] text-[color:color-mix(in_srgb,var(--ap-sky)_82%,var(--ap-ink))] border-[color-mix(in_srgb,var(--ap-sky)_20%,transparent)]`;
const BANNER_WARN = `${BANNER} bg-[var(--ap-gold-soft)] text-[color:color-mix(in_srgb,var(--ap-gold)_78%,var(--ap-ink))] border-[color-mix(in_srgb,var(--ap-gold)_25%,transparent)]`;
const BANNER_BAD = `${BANNER} bg-[var(--ap-red-soft)] text-[color:var(--ap-red)] border-[color-mix(in_srgb,var(--ap-red)_22%,transparent)]`;
const BANNER_OK = `${BANNER} bg-[var(--ap-green-soft)] text-[color:var(--ap-green)] border-[color-mix(in_srgb,var(--ap-green)_22%,transparent)]`;

const GRID_TWO = `grid gap-4 grid-cols-2 max-[960px]:grid-cols-1 items-start`;
const FORM_STACK = `flex flex-col gap-[14px]`;
const FIELD = `flex flex-col gap-[6px] min-w-0 [&>label]:flex [&>label]:items-center [&>label]:justify-between [&>label]:gap-[8px] [&>label]:text-[12px] [&>label]:font-[700] [&>label]:text-muted [&>label]:tracking-[.01em]`;
const INPUT = `w-full h-[46px] px-[14px] rounded-[13px] border border-line bg-[color:color-mix(in_srgb,var(--surface,#fff)_86%,transparent)] text-ink text-[14px] font-[550] outline-none [transition:border-color_.15s,box-shadow_.15s] placeholder:text-dim placeholder:font-[450] focus:outline-none focus:border-[color:var(--ap-violet)] focus:shadow-[0_0_0_3px_var(--ap-violet-soft)]`;
const HINT = `text-[11.5px] text-muted leading-[1.45]`;
const MINI_NOTE = `text-[11px] leading-[1.5] text-muted`;
const PROFILE_PREVIEW = `flex items-center gap-3 p-3 rounded-[18px] bg-[color-mix(in_srgb,var(--ap-ink)_3%,var(--surface,#fff))] border border-line max-[560px]:flex-wrap [&_b]:block [&_b]:text-[15px] [&_b]:font-[730] [&_b]:tracking-[-.015em] [&_b]:[overflow-wrap:anywhere] [&_small]:block [&_small]:text-[11.5px] [&_small]:text-muted [&_small]:mt-px`;

const LIST = `flex flex-col`;
const ROW = `group flex items-center gap-3 px-[2px] py-[13px] border-b border-[color-mix(in_srgb,var(--ap-border)_75%,transparent)] min-w-0 first:pt-[2px] last:pb-[2px] last:border-b-0`;
const ROW_IC = `w-[38px] h-[38px] rounded-[12px] grid place-items-center flex-none text-base [transition:transform_.18s_ease] group-hover:[transform:translateY(-1px)_scale(1.04)]`;
const ROW_IC_TONES = {
  mint: `${ROW_IC} bg-[var(--ap-green-soft)] text-[color:var(--ap-green)]`,
  sky: `${ROW_IC} bg-[var(--ap-sky-soft)] text-[color:var(--ap-sky)]`,
  violet: `${ROW_IC} bg-[var(--ap-violet-soft)] text-[color:var(--ap-violet)]`,
};
const ROW_TX = `flex-1 min-w-0 flex flex-col gap-[2px] [&_b]:text-[13px] [&_b]:font-[650] [&_b]:truncate [&_small]:text-[11.5px] [&_small]:text-muted [&_small]:truncate`;

const AVATAR_GRID = `grid grid-cols-4 gap-[10px] max-[720px]:gap-2 max-[560px]:grid-cols-3`;
const AVATAR_OPT = `relative flex flex-col items-center gap-[3px] px-[6px] pt-[10px] pb-[11px] rounded-[18px] border-[1.5px] border-line bg-[color-mix(in_srgb,var(--surface,#fff)_64%,transparent)] text-ink cursor-pointer [transition:transform_.15s,border-color_.15s,box-shadow_.15s,background_.15s] hover:-translate-y-0.5 hover:border-[color-mix(in_srgb,var(--ap-violet)_36%,transparent)] [&_b]:text-[12px] [&_b]:font-[700] [&_small]:text-[10px] [&_small]:text-muted`;
const AVATAR_OPT_ON = `border-[color-mix(in_srgb,var(--ap-violet)_62%,transparent)] shadow-[0_0_0_3px_var(--ap-violet-soft)] bg-[color-mix(in_srgb,var(--ap-violet)_7%,var(--surface,#fff))]`;
const AVATAR_ART = `w-[72px] h-[76px] rounded-[16px] grid place-items-center overflow-hidden mb-[3px] bg-[radial-gradient(circle_at_50%_35%,color-mix(in_srgb,var(--ba,#D2663E)_32%,#fff),color-mix(in_srgb,var(--bb,#CF8F6F)_18%,var(--surface,#fff)))] border border-[color-mix(in_srgb,var(--ba,#D2663E)_24%,transparent)] max-[720px]:w-[58px] max-[720px]:h-[62px] [&_img]:w-[84%] [&_img]:h-[84%] [&_img]:object-contain [&_img]:block`;
const AVATAR_CHECK = `absolute top-[6px] right-[6px] w-5 h-5 rounded-full grid place-items-center text-white bg-[var(--ap-violet)] shadow-[0_4px_10px_-4px_rgba(215,120,85,.8)]`;

const MONO = `font-mono tabular-nums`;

const AVATARS = Object.keys(ROBOT_META);

function ProfileDesktop() {
  const router = useRouter();
  const { data, loading, error, reload, setData } = useApi('/api/account');
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState('nova');
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (data?.user && !ready) {
      setName(data.user.full_name || '');
      setAvatar(ROBOT_META[data.user.avatar_key] ? data.user.avatar_key : 'nova');
      setReady(true);
    }
  }, [data, ready]);

  if (loading && !data) return <EmotradexLoader label="Loading your account" />;
  if (error && !data) return <ErrorBox message={error} onRetry={reload} />;
  if (!data) return null;

  const user = data.user;
  const dirty = name.trim() !== (user.full_name || '').trim() || avatar !== (ROBOT_META[user.avatar_key] ? user.avatar_key : 'nova');

  async function save(e) {
    e.preventDefault();
    if (saving) return;
    setFormError('');
    const clean = name.trim().replace(/\s+/g, ' ');
    if (clean.length === 1) { setFormError('Enter your full name (at least 2 characters).'); return; }
    setSaving(true);
    try {
      const res = await api('/api/account', { method: 'PATCH', body: { action: 'profile', full_name: clean, avatar_key: avatar } });
      setData({ ...data, ...res, user: res.user, security: res.security || data.security, settings: res.settings || data.settings });
      toast('Profile updated');
      router.refresh();
    } catch (err) {
      setFormError(err.message || 'Could not update your profile.');
    } finally {
      setSaving(false);
    }
  }

  function reset() {
    setName(user.full_name || '');
    setAvatar(ROBOT_META[user.avatar_key] ? user.avatar_key : 'nova');
    setFormError('');
  }

  return (
    <div>
      <PageHead
        back={{ href: '/app/account', label: 'Account' }}
        icon="user"
        eyebrow="Personal details"
        title="Edit profile"
        sub="Choose the name and robot avatar shown on your account and across the app."
        actions={<Link href="/app/account" className={BTN_GHOST_SM}><Icon name="arrowLeft" size={15} /> Back to account</Link>}
      />

      <form onSubmit={save} className={GRID_TWO} noValidate>
        <div className={`${CARD_LG} ${FORM_STACK}`}>
          <div className={`${CARD_H} mb-[2px]!`}><h3><Icon name="avatar" size={17} /> Your details</h3></div>
          <div className={PROFILE_PREVIEW}>
            <Avatar kind={avatar} size={72} ring />
            <div className="min-w-0">
              <b>{name.trim() || 'Your name'}</b>
              <small>{nicePhone(user.username)} · {user.role === 'member' ? 'Member' : user.role === 'csr' ? 'Support' : 'Admin'}</small>
            </div>
          </div>
          <div className={FIELD}>
            <label htmlFor="pf-name">Full name <span className={HINT}>Shown on your dashboard</span></label>
            <input
              id="pf-name" className={INPUT} autoComplete="name" maxLength={80} placeholder="e.g. Juan Dela Cruz"
              value={name} onChange={(e) => { setName(e.target.value); setFormError(''); }}
            />
            <span className={HINT}>Leave blank to show your phone number instead. 2–80 characters.</span>
          </div>
          <div className={FIELD}>
            <label>Phone number <span className={HINT}>Cannot be changed</span></label>
            <input className={`${INPUT} ${MONO}`} value={nicePhone(user.username)} readOnly disabled aria-label="Phone number" />
            <span className={HINT}>Your 10-digit number is your sign-in username. Contact support if you need help with it.</span>
          </div>
          {formError ? <div className={BANNER_BAD}><Icon name="warning" size={17} /><span>{formError}</span></div> : null}
          <div className="flex gap-2 flex-wrap">
            <button type="submit" className={BTN_PRIMARY} disabled={saving || !dirty}>
              {saving ? <Spinner label="Saving…" small /> : <><Icon name="check" size={16} /> Save profile</>}
            </button>
            <button type="button" className={BTN_GHOST} onClick={reset} disabled={saving || !dirty}>Reset</button>
          </div>
        </div>

        <div className={CARD_LG}>
          <div className={CARD_H}><h3><Icon name="bot" size={17} /> Robot avatar</h3><small>Pick your favourite</small></div>
          <p className={`${MINI_NOTE} mb-3`}>Your avatar appears in the sidebar, top bar and account pages. Choose any of the eight EmotradeX robots.</p>
          <div className={AVATAR_GRID} role="radiogroup" aria-label="Robot avatar">
            {AVATARS.map((k) => {
              const meta = ROBOT_META[k];
              const on = avatar === k;
              return (
                <button
                  key={k} type="button" role="radio" aria-checked={on}
                  className={`${AVATAR_OPT}${on ? ` ${AVATAR_OPT_ON}` : ''}`}
                  onClick={() => { setAvatar(k); setFormError(''); }}
                  style={{ '--ba': meta.a, '--bb': meta.b }}
                >
                  <span className={AVATAR_ART}><img src={`/robots/${k}.svg`} alt="" /></span>
                  <b>{meta.name}</b>
                  <small>Lv {meta.level}</small>
                  {on ? <span className={AVATAR_CHECK}><Icon name="check" size={12} /></span> : null}
                </button>
              );
            })}
          </div>
          <div className={`${BANNER_INFO} mt-[14px]`}>
            <Icon name="info" size={16} />
            <span>Avatar changes apply across the app after you save — your robots in the fleet are not affected.</span>
          </div>
        </div>
      </form>
    </div>
  );
}

export default function ProfilePage() {
  const isMobile = useIsMobile();
  return isMobile ? <AccountProfileMobile /> : <ProfileDesktop />;
}
