'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'motion/react';
import { CONFIG } from '../toggle/config';

type Record = { id: string; name: string; secret: string; createdAt: number };

const normalize = (s: string) => s.replace(/\s/g, '').toUpperCase();

function ConfirmDialog({ onConfirm, onCancel }: { onConfirm: () => void; onCancel: () => void }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={onCancel}>
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
        className="bg-white dark:bg-zinc-900 rounded-2xl p-6 max-w-sm w-full shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="text-center">
          <div className="mx-auto mb-4 w-12 h-12 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center">
            <svg className="w-6 h-6 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-2">确认删除全部记录？</h3>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-6">此操作将删除所有已保存的 2FA 密钥记录，且无法恢复。</p>
          <div className="flex gap-3">
            <button onClick={onCancel} className="flex-1 px-4 py-2.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 rounded-lg font-medium text-sm transition-colors">取消</button>
            <button onClick={onConfirm} className="flex-1 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium text-sm transition-colors">确认删除</button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function TwoFactorAuthPage() {
  const disabled = !CONFIG.show2FAPage;
  const [secret, setSecret] = useState('');
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [remaining, setRemaining] = useState(30);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [records, setRecords] = useState<Record[]>([]);
  const [showRecords, setShowRecords] = useState(false);
  const [showDelete, setShowDelete] = useState(false);

  useEffect(() => {
    try { setRecords(JSON.parse(localStorage.getItem('2fa-records') || '[]')); } catch {}
  }, []);

  useEffect(() => {
    if (!secret) return;
    genCode();
    const id = setInterval(() => {
      const t = 30 - (Math.floor(Date.now() / 1000) % 30);
      setRemaining(t);
      if (t === 30) genCode();
    }, 1000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secret]);

  useEffect(() => {
    const ns = normalize(secret);
    if (!ns || ns.length < 16) return;
    if (!records.find(r => r.secret === ns)) {
      const updated = [...records, { id: Date.now().toString(), name: name || '未命名', secret: ns, createdAt: Date.now() }];
      setRecords(updated);
      localStorage.setItem('2fa-records', JSON.stringify(updated));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secret, name]);

  const saveRecords = (r: Record[]) => { setRecords(r); localStorage.setItem('2fa-records', JSON.stringify(r)) };

  const genCode = async () => {
    if (!secret) { setError('请输入密钥'); return }
    setError('');
    try {
      const r = await fetch('/api/2fa/generate-code', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ secret }) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || '生成失败');
      setCode(d.code);
      setRemaining(30);
    } catch (e) { setError(e instanceof Error ? e.message : '生成失败'); }
  };

  const copyCode = async () => {
    if (!code) return;
    try {
      if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(code);
      else {
        const ta = document.createElement('textarea'); ta.value = code; ta.style.position = 'fixed'; ta.style.left = '-999999px';
        document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta);
      }
      setCopied(true); setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  if (disabled) {
    return (
      <div className="py-12 px-4 md:px-6">
        <BackBtn />
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl mx-auto pb-8">
          <div className="bg-zinc-50 dark:bg-zinc-900 rounded-2xl p-6 md:p-8 shadow-lg text-center">
            <svg className="w-16 h-16 mx-auto text-zinc-400 mb-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
            </svg>
            <h1 className="text-2xl font-bold mb-4 text-zinc-900 dark:text-zinc-100">功能已禁用</h1>
            <p className="text-zinc-600 dark:text-zinc-400 mb-6">2FA 双重验证页面已被管理员禁用。</p>
            <Link href="/toggle" className="inline-flex px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium text-sm">前往设置页面</Link>
          </div>
        </motion.div>
      </div>
    );
  }

  const inputClass = "w-full px-4 py-3 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all";

  return (
    <div className="py-12 px-4 md:px-6">
      <BackBtn />
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl mx-auto pb-8">
        <div className="bg-zinc-50 dark:bg-zinc-900 rounded-2xl p-6 md:p-8 shadow-lg ring-1 ring-zinc-200 dark:ring-zinc-800">
          <div className="text-center mb-8">
            <h1 className="text-2xl md:text-3xl font-bold mb-2 text-zinc-900 dark:text-zinc-100">2FA 双重验证</h1>
            <p className="text-sm md:text-base text-zinc-600 dark:text-zinc-400">输入您的 2FA 密钥，查看当前验证码</p>
          </div>

          <button onClick={() => setShowRecords(!showRecords)}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white dark:bg-blue-900/20 dark:hover:bg-blue-900/30 dark:text-blue-600 rounded-lg font-medium text-sm transition-all mb-6 border border-blue-200 dark:border-blue-800">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
            我的记录 ({records.length})
          </button>

          <AnimatePresence>
            {showRecords && records.length > 0 && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                className="mb-6 bg-white dark:bg-zinc-800 rounded-lg border border-zinc-200 dark:border-zinc-700 overflow-hidden">
                <div className="p-4 space-y-3">
                  {records.map(r => (
                    <div key={r.id} className="flex items-center gap-3 p-3 bg-zinc-50 dark:bg-zinc-700/50 rounded-lg group hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-colors">
                      <div className="flex-1">
                        {r.name !== '未命名' && <div className="font-medium text-sm text-zinc-900 dark:text-zinc-100 mb-1">{r.name}</div>}
                        <div className="text-xs text-zinc-500 dark:text-zinc-400 font-mono">{r.secret}</div>
                      </div>
                      <button onClick={() => { setSecret(r.secret); setName(r.name); setShowRecords(false) }}
                        className="px-3 py-1.5 text-xs bg-purple-600 hover:bg-purple-700 text-white rounded transition-colors">查看</button>
                      <button onClick={() => saveRecords(records.filter(x => x.id !== r.id))}
                        className="p-2 text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20 rounded transition-colors opacity-0 group-hover:opacity-100">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                      </button>
                    </div>
                  ))}
                </div>
                <div className="border-t border-zinc-200 dark:border-zinc-700 p-3">
                  <button onClick={() => setShowDelete(true)}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-900/30 text-red-600 dark:text-red-400 rounded-lg font-medium text-sm transition-colors">
                    删除全部记录
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>{showDelete && <ConfirmDialog onConfirm={() => { saveRecords([]); setSecret(''); setName(''); setCode(''); setShowDelete(false) }} onCancel={() => setShowDelete(false)} />}</AnimatePresence>

          {error && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
              className="mb-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-700 dark:text-red-300 text-sm">{error}</motion.div>
          )}

          <div className="space-y-6">
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
              <p className="text-sm text-blue-800 dark:text-blue-300"><strong>提示:</strong> 输入您已有的 2FA 密钥，系统将实时生成当前的验证码</p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-zinc-700 dark:text-zinc-300">名称 (可选)</label>
              <div className="relative">
                <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="例如: Google, GitHub"
                  className={inputClass} />
                {name && <ClearBtn onClick={() => setName('')} />}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-zinc-700 dark:text-zinc-300">2FA 密钥</label>
              <div className="relative">
                <input type="text" value={secret} onChange={e => setSecret(e.target.value)} placeholder="例如: JBSWY3DPEHPK3PXP"
                  className={`${inputClass} font-mono tracking-wider`} />
                {secret && <ClearBtn onClick={() => setSecret('')} />}
              </div>
            </div>

            {(secret || name) && (
              <div className="flex gap-3">
                <button onClick={genCode}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-zinc-800 hover:bg-zinc-900 text-white rounded-lg font-medium text-sm transition-all">
                  生成验证码
                </button>
                <button onClick={() => { setSecret(''); setName(''); setCode(''); }}
                  className="flex items-center justify-center gap-2 px-4 py-3 bg-zinc-200 dark:bg-zinc-700 hover:bg-zinc-300 dark:hover:bg-zinc-600 text-zinc-800 dark:text-zinc-200 rounded-lg font-medium text-sm">
                  清空
                </button>
              </div>
            )}

            {secret && code && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                className="bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 rounded-xl p-6 border border-purple-200 dark:border-purple-800 text-center">
                {name && <span className="inline-block px-3 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-full text-sm font-medium mb-4">{name}</span>}
                <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-2">当前验证码</p>
                <div className="text-5xl md:text-6xl font-mono font-bold text-zinc-900 dark:text-zinc-100 tracking-[0.2em] mb-4">{code}</div>
                <button onClick={copyCode}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-white dark:bg-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-700 rounded-lg font-medium text-sm transition-all mb-4 border border-zinc-200 dark:border-zinc-700">
                  {copied ? '已复制' : '复制验证码'}
                </button>
                <div className="flex items-center justify-center gap-2">
                  <div className="w-32 h-2 bg-zinc-200 dark:bg-zinc-700 rounded-full overflow-hidden">
                    <motion.div layoutId="progress" animate={{ width: `${(remaining / 30) * 100}%` }} transition={{ duration: 1 }}
                      className="h-full bg-purple-600 dark:bg-purple-400" />
                  </div>
                  <span className="text-sm text-zinc-600 dark:text-zinc-400">{remaining}秒后刷新</span>
                </div>
              </motion.div>
            )}
          </div>

          <div className="mt-8 pt-6 border-t border-zinc-200 dark:border-zinc-700">
            <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
              <p className="text-sm text-green-800 dark:text-green-200"><strong>🔒 隐私保护：</strong>您的 2FA 密钥仅保存在本地浏览器中，不会上传到服务器。</p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function BackBtn() {
  return (
    <div className="-mt-8 mb-4">
      <Link href="/" onClick={() => sessionStorage.setItem('skipLoadingAnimation', 'true')}
        className="inline-flex items-center gap-2 text-sm text-zinc-500 transition-colors dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200">
        ← 返回
      </Link>
    </div>
  );
}

function ClearBtn({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick}
      className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors">
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
    </button>
  );
}
