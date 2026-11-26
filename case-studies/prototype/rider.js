function switchTab(tabId) {
            document.querySelectorAll('.tab-content').forEach(el => el.classList.add('hidden'));
            document.querySelectorAll('.nav-btn').forEach(btn => {
                btn.classList.remove('text-slate-900');
                btn.classList.add('text-slate-400');
            });

            const targetTab = document.getElementById(`tab-${tabId}`);
            if (targetTab) targetTab.classList.remove('hidden');

            const targetNav = document.getElementById(`nav-${tabId}`);
            if (targetNav) {
                targetNav.classList.remove('text-slate-400');
                targetNav.classList.add('text-slate-900');
            }
        }

        // Toast Feedback System
        function showToast(message, type = 'info') {
            const container = document.getElementById('toast-container');
            if (!container) return;

            const toast = document.createElement('div');
            toast.className = `p-3 rounded-xl text-xs font-mono font-bold shadow-lg transition-all transform translate-y-0 opacity-100 flex items-center justify-between ${
                type === 'success' ? 'bg-emerald-900 text-emerald-100 border border-emerald-700' : 'bg-slate-900 text-white border border-slate-700'
            }`;
            toast.innerHTML = `<span>${message}</span><i class="fa-solid fa-check text-meituan-brand ml-2"></i>`;

            container.appendChild(toast);

            setTimeout(() => {
                toast.classList.add('opacity-0', '-translate-y-2');
                setTimeout(() => toast.remove(), 300);
            }, 2500);
        }

        // Modal Controls
        function openOrderDetail(orderId) {
            const modal = document.getElementById('modal-order-detail');
            if (modal) modal.classList.remove('hidden');
        }

        function closeModal(modalId) {
            const modal = document.getElementById(modalId);
            if (modal) modal.classList.add('hidden');
        }

        function grabOrder(storeName) {
            showToast(`成功接单并录入订单 [${storeName}]！`, 'success');
        }

        function toggleVoiceAI(show) {
            const modal = document.getElementById('modal-voice-ai');
            if (modal) {
                if (show) modal.classList.remove('hidden');
                else modal.classList.add('hidden');
            }
        }

        function simulateVoiceInput(text) {
            const label = document.getElementById('voice-recognized-text');
            if (label) label.textContent = `识别中: "${text}"`;
            setTimeout(() => {
                showToast(`AI 已收到语音指令: "${text}"，已在全局更新！`, 'success');
                toggleVoiceAI(false);
            }, 800);
        }

        function executeOrderSwap() {
            showToast('已完成 AI 动态换单！避开出餐积压，预计节省 8 分钟！', 'success');
        }

        function confirmPickup() {
            showToast('取餐成功！已自动开启极速配路线规划', 'success');
        }

        function reportException(reason) {
            showToast(`异常 [${reason}] 已打标，AI 已为该单免罚申报备案`, 'success');
        }

        
addEventListener('keydown',e=>{if(e.key==='Escape'){const active=document.querySelector('#modal-voice-ai:not(.hidden),#modal-order-detail:not(.hidden)');if(active)active.classList.add('hidden');else parent.postMessage({type:'close-prototype'},location.origin);}});