// js/vaults/shopping.js
window.ShoppingVault = {
    _filter:'Wishlist',
    selectFilter(i){this._filter=['Wishlist','Bought'][i]||'Wishlist';App.renderCurrentView();},

    _chipSelect(btn, fieldId, bg) {
        btn.closest('div').querySelectorAll('button').forEach(b => b.style.background = 'transparent');
        btn.style.background = bg;
        document.getElementById(fieldId).value = btn.dataset.val;
    },
    render(container) {
        const friendEmail = AppState.get().viewParam;
        let items = [];
        let vaultTitle = "Shopping Vault";
        let isFriendVault = false;
        
        if (friendEmail && window.CircleSync) {
            isFriendVault = true;
            items = window.CircleSync.getFriendShoppingItems(friendEmail) || [];
            const friend = (window.CircleSync.friends || []).find(f => f.email === friendEmail);
            vaultTitle = friend ? `${friend.name.split(' ')[0]}'s Vault` : "Friend's Vault";
        } else {
            let localItems = VaultStorage.get('shopping') || [];
            // Remove any items that were accidentally saved with a friend tag
            items = localItems.filter(i => !i._circleFriend);
            items.forEach(i => i._isLocal = true);
        }

        const query = AppState.get().searchQuery ? AppState.get().searchQuery.toLowerCase() : '';
        
        const filteredItems=items.filter(i=>((this._filter==='Bought')===!!i.bought)&&(String(i.name||'').toLowerCase().includes(query)||String(i.category||'').toLowerCase().includes(query)));

        let html = `
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:20px;">
                <h2 style="font-size:20px; margin:0;">${vaultTitle}</h2>
                ${!isFriendVault ? `<button class="btn-primary" style="padding:8px 16px; font-size:13px;" onclick="UI.openForm('shopping')">+ Add Item</button>` : ''}
            </div>

            <div style="position:relative; margin-bottom:16px;">
                <span class="dv-search-icon">${DVUI.icon('search',17)}</span>
                <input id="vault-search-input" type="text" class="glass-input" placeholder="Search items..." style="padding-left:36px;" value="${DV.e(AppState.get().searchQuery || '')}" oninput="AppState.set({searchQuery: this.value}); window.App.renderCurrentView();">
            </div>
            ${DVUI.segmented(['Wishlist','Bought'],this._filter,'ShoppingVault.selectFilter')}
        `;

        if (filteredItems.length === 0) {
            html += `
                <div class="glass-card" style="text-align:center; padding:40px 20px; margin-top:24px;">
                    <div style="margin-bottom:16px;">
                        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" style="color:var(--text-tertiary);"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line><path d="M16 10a4 4 0 0 1-8 0"></path></svg>
                    </div>
                    <h3 style="margin-bottom:5px;">${this._filter==='Bought'?'No bought items':'Empty Wishlist'}</h3>
                    <p class="text-small">${this._filter==='Bought'?'Mark an item as bought to see it here.':'Add products you want to buy later.'}</p>
                </div>
            `;
        } else {
            const toBuy   = filteredItems.filter(i => i.bought !== true);
            const bought  = filteredItems.filter(i => i.bought === true);

            const renderCard = (item, isBought) => {
                const nameStyle   = isBought ? 'text-decoration:line-through; opacity:0.6;' : '';
                const cardOpacity = '';
                const badge       = isBought
                    ? `<div class="status-pill" style="background:rgba(52,199,89,0.15); color:#30d158; font-size:9px;">✓ BOUGHT</div>`
                    : "";

                const safeId = (item.id || '').replace(/'/g, "\\'");
                const safeName = (item.name || '').replace(/'/g, "\\'").replace(/"/g, '&quot;');
                const actionBtns = item._isLocal ? (isBought
                    ? `
                        <button class="glass-btn" style="padding:6px; border-radius:12px; font-size:14px; color:var(--text-secondary); border-color:rgba(255,255,255,0.05); display:flex; align-items:center; justify-content:center;" onclick="event.stopPropagation(); ShoppingVault.showProductMenu('${safeId}', true, '${safeName}', '${(item.url || '').replace(/'/g, "\\'")}')" title="Options">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="1"></circle><circle cx="12" cy="5" r="1"></circle><circle cx="12" cy="19" r="1"></circle></svg>
                        </button>
                    `
                    : `
                        <button class="glass-btn" style="padding:6px; border-radius:12px; font-size:14px; color:var(--text-secondary); border-color:rgba(255,255,255,0.05); display:flex; align-items:center; justify-content:center;" onclick="event.stopPropagation(); ShoppingVault.showProductMenu('${safeId}', false, '${safeName}', '${(item.url || '').replace(/'/g, "\\'")}')" title="Options">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="1"></circle><circle cx="12" cy="5" r="1"></circle><circle cx="12" cy="19" r="1"></circle></svg>
                        </button>
                    `) : ''; // Empty if it's a friend's item

                const addedByHtml = item._circleFriend 
                    ? `<div style="font-size:11px; color:var(--text-tertiary); margin-top:2px;">Added by ${DV.e(item._circleFriend)}</div>` 
                    : '';

                const metaParts = [item.category, item.size, item.fit].filter(Boolean);
                const metaHtml = metaParts.length > 0
                    ? `<div style="font-size:11px; color:var(--text-tertiary); margin-top:2px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${DV.e(metaParts.join(' · '))}</div>`
                    : '';

                return `
                    <div class="glass-card" onclick="${!item._isLocal ? `ShoppingVault.viewFriendItem('${item.id}', '${item._friendEmail}')` : (isBought ? '' : `ShoppingVault.editItem('${item.id}')`)}" style="padding:16px; display:flex; gap:16px; align-items:center; ${isBought && item._isLocal ? '' : 'cursor:pointer;'} ${cardOpacity}">
                        ${item.image && /^data:image\/(png|jpeg|webp|gif);base64,|^https?:\/\//i.test(item.image) ? `<div style="flex-shrink:0; cursor:pointer; position:relative; z-index:2;" onclick="event.stopPropagation(); window.open('${item.url || item.image}', '_blank')"><img src="${DV.e(item.image)}" draggable="false" style="width:64px; height:64px; object-fit:cover; border-radius:12px; background:var(--glass-overlay);"></div>` : `<div style="width:64px; height:64px; flex-shrink:0; border-radius:12px; background:var(--glass-overlay); display:flex; align-items:center; justify-content:center; font-size:24px; cursor:pointer; position:relative; z-index:2;" onclick="event.stopPropagation(); window.open('${item.url || '#'}', '_blank')">${ShoppingVault.getEmojiForProduct(item.name)}</div>`}
                        <div style="flex:1; overflow:hidden;">
                            <div style="display:flex; justify-content:space-between; align-items:flex-start;">
                                <div style="font-weight:600; font-size:15px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; color:var(--text-primary); margin-bottom:4px; ${nameStyle}">${DV.e(item.name)}</div>
                                ${badge}
                            </div>
                            <div style="font-weight:700; font-size:16px; margin-bottom:2px;">${item.price ? DV.e((item.currency || '₹') + item.price) : ''}</div>
                            ${metaHtml}
                            ${addedByHtml}
                        </div>
                        ${item._isLocal&&!isBought?'<button class="dv-icon-button" aria-label="Mark bought" onclick="event.stopPropagation();ShoppingVault.markBought(\''+safeId+'\')">'+DVUI.icon('shield',20)+'</button>':''}
                        ${actionBtns || item.url ? `<div style="flex-shrink:0; display:flex; align-items:center; gap:6px;">${item.url ? `<a href="${/^https?:\/\//i.test(item.url)?DV.e(item.url):'#'}" target="_blank" onclick="event.stopPropagation();" class="glass-btn" style="width:28px; height:28px; border-radius:50%; padding:0; display:flex; align-items:center; justify-content:center; border-color:rgba(50,173,230,0.25); background:rgba(50,173,230,0.08); color:var(--accent-cyan); text-decoration:none; font-size:13px;" title="Open Link">↗</a>` : ''}${actionBtns}</div>` : ''}
                    </div>
                `;
            };

            html += `<div class="shopping-list" style="display:flex; flex-direction:column; gap:12px;">`;
            toBuy.forEach(item => { html += renderCard(item, false); });

            if (bought.length > 0) {
                html += `
                    <div style="display:flex; align-items:center; gap:8px; margin-top:12px; margin-bottom:4px;">
                        <div style="font-size:12px; font-weight:600; color:var(--text-tertiary); letter-spacing:0.5px; text-transform:uppercase;">Bought ✓</div>
                        <div style="flex:1; height:1px; background:rgba(255,255,255,0.06);"></div>
                        <div style="font-size:11px; color:var(--text-tertiary);">${bought.length} item${bought.length > 1 ? 's' : ''}</div>
                        ${!isFriendVault ? `<button onclick="UI.confirmDelete('bought items', () => ShoppingVault.clearBought())" style="background:none; border:none; color:#ff3b30; font-size:11px; font-weight:600; cursor:pointer; padding:2px 6px;">Clear</button>` : ''}
                    </div>
                `;
                bought.forEach(item => { html += renderCard(item, true); });
            }

            html += `</div>`;
        }

        container.innerHTML = html;
    },

    showProductMenu(id, isBought, name, url) {
        var actions = [];

        if (isBought) {
            actions.push({
                label: 'Move back to Wishlist',
                icon: '🔄',
                action: () => ShoppingVault.unmarkBought(id)
            });
        } else {
            actions.push({
                label: 'Mark as Bought',
                icon: '✓',
                action: () => ShoppingVault.markBought(id)
            });
        }

        actions.push({
            label: 'Edit Product',
            icon: '✏️',
            action: () => ShoppingVault.editItem(id)
        });

        if (url) {
            actions.push({
                label: 'Copy Link',
                icon: '📋',
                action: () => {
                    navigator.clipboard.writeText(url).then(() => {
                        window.UI.showToast('Link copied! 📋');
                    }).catch(e => console.error('Could not copy text: ', e));
                }
            });
        }

        actions.push({
            label: 'Delete Product',
            icon: '🗑️',
            action: () => UI.confirmDelete(name, "ShoppingVault.deleteItem('" + id + "')"),
            danger: true
        });

        window.UI.showActionMenu(name, actions);
    },

    getEmojiForProduct(name) {
        if (!name) return '🛒';
        const n = name.toLowerCase();
        
        if (n.includes('pant') || n.includes('jeans')) return '👖';
        if (n.includes('shirt') || n.includes('top') || n.includes('tshirt')) return '👕';
        if (n.includes('dress')) return '👗';
        if (n.includes('shoe') || n.includes('sneaker') || n.includes('boot')) return '👟';
        if (n.includes('jacket') || n.includes('coat')) return '🧥';
        if (n.includes('hat') || n.includes('cap')) return '🧢';
        if (n.includes('bag') || n.includes('backpack') || n.includes('purse')) return '🎒';
        if (n.includes('watch') || n.includes('smartwatch')) return '⌚';
        if (n.includes('phone') || n.includes('mobile') || n.includes('iphone') || n.includes('smartphone')) return '📱';
        if (n.includes('laptop') || n.includes('macbook') || n.includes('computer') || n.includes('pc')) return '💻';
        if (n.includes('headphone') || n.includes('earbud') || n.includes('airpod')) return '🎧';
        if (n.includes('tv') || n.includes('television')) return '📺';
        if (n.includes('camera') || n.includes('dslr')) return '📷';
        if (n.includes('mouse')) return '🖱️';
        if (n.includes('keyboard')) return '⌨️';
        if (n.includes('milk')) return '🥛';
        if (n.includes('bread')) return '🍞';
        if (n.includes('coffee') || n.includes('tea')) return '☕';
        if (n.includes('water')) return '💧';
        if (n.includes('apple') || n.includes('fruit')) return '🍎';
        if (n.includes('meat') || n.includes('chicken') || n.includes('beef')) return '🥩';
        if (n.includes('pizza')) return '🍕';
        if (n.includes('snack') || n.includes('chips')) return '🥨';
        if (n.includes('beauty') || n.includes('makeup') || n.includes('lipstick')) return '💄';
        
        return '🛒';
    },

    dragStart(e, id) {
        e.dataTransfer.setData('text/plain', id);
        e.dataTransfer.effectAllowed = 'move';
        e.target.style.opacity = '0.5';
    },

    dragEnd(e) {
        e.target.style.opacity = '1';
    },

    dragOver(e) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
    },

    drop(e, targetId) {
        e.preventDefault();
        const draggedId = e.dataTransfer.getData('text/plain');
        if (draggedId === targetId) return;

        let items = VaultStorage.get('shopping');
        const draggedIndex = items.findIndex(i => i.id === draggedId);
        const targetIndex = items.findIndex(i => i.id === targetId);
        
        if (draggedIndex > -1 && targetIndex > -1) {
            const [draggedItem] = items.splice(draggedIndex, 1);
            items.splice(targetIndex, 0, draggedItem);
            localStorage.setItem('dv_shopping', JSON.stringify(items));
            window.App.renderCurrentView();
        }
    },

    deleteItem(id) {
        VaultStorage.delete('shopping', id);
        window.UI.showToast('Moved to Trash 🗑️');
        window.App.renderCurrentView(); 
    },

    markBought(id) {
        const item=VaultStorage.update('shopping', id, { bought: true });
        window.ExpensesVault?.recordShopping(item);
        window.App.renderCurrentView();
    },

    unmarkBought(id) {
        const item=VaultStorage.update('shopping', id, { bought: false });
        window.ExpensesVault?.undoShopping(item);
        window.App.renderCurrentView();
    },

    clearBought() {
        const bought = VaultStorage.get('shopping').filter(i => i.bought === true);
        bought.forEach(i => VaultStorage.delete('shopping', i.id));
        window.App.renderCurrentView();
    },

    editItem(id) {
        const item = VaultStorage.get('shopping').find(i => i.id === id);
        if(item) {
            window.UI.showModal(this.getEditFormHTML(item));
        }
    },
    
    viewFriendItem(id, friendEmail) {
        if (!window.CircleSync) return;
        const items = window.CircleSync.getFriendShoppingItems(friendEmail) || [];
        const item = items.find(i => i.id === id);
        if(item) {
            window.UI.showModal(this.getViewFormHTML(item));
        }
    },
    
    getViewFormHTML(item) {
        return `
            <div class="modal-header">
                <h3>Product Details</h3>
                <button class="modal-close" onclick="UI.closeModal()">✕</button>
            </div>
            <div style="padding:10px 0;">
                <div style="font-size:18px; font-weight:600; margin-bottom:8px;">${DV.e(item.name)}</div>
                <div style="font-size:20px; font-weight:700; color:var(--text-primary); margin-bottom:16px;">${item.price ? DV.e((item.currency || '₹') + item.price) : 'No price set'}</div>
                
                <div style="background:var(--glass-overlay); border-radius:12px; padding:12px; margin-bottom:16px;">
                    ${item.category ? `<div style="margin-bottom:8px; display:flex; justify-content:space-between;"><span style="color:var(--text-secondary); font-size:14px;">Category:</span> <span style="font-weight:500;">${item.category}</span></div>` : ''}
                    ${item.size ? `<div style="margin-bottom:8px; display:flex; justify-content:space-between;"><span style="color:var(--text-secondary); font-size:14px;">Size:</span> <span style="font-weight:500;">${item.size}</span></div>` : ''}
                    ${item.fit ? `<div style="display:flex; justify-content:space-between;"><span style="color:var(--text-secondary); font-size:14px;">Fit:</span> <span style="font-weight:500;">${item.fit}</span></div>` : ''}
                    ${!item.category && !item.size && !item.fit ? '<div style="color:var(--text-secondary); font-size:13px; text-align:center;">No extra details provided</div>' : ''}
                </div>
                
                ${item.url ? `
                    <div style="margin-top:20px; display:flex; gap:12px;">
                        <button class="btn-primary" style="flex:1; display:flex; align-items:center; justify-content:center; gap:8px;" onclick="window.open('${item.url.replace(/'/g, "\\'")}', '_blank')">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
                            Open Link
                        </button>
                        <button class="glass-btn" style="flex:1; display:flex; align-items:center; justify-content:center; gap:8px; border-radius:12px; font-weight:600; padding:12px;" onclick="navigator.clipboard.writeText('${item.url.replace(/'/g, "\\'")}'); window.UI.showToast('Link copied! 📋')">
                            📋 Copy Link
                        </button>
                    </div>
                ` : ''}
            </div>
        `;
    },
    
    getEditFormHTML(item) {
        return `
            <div class="modal-header">
                <h3>Edit Product</h3>
                <button class="modal-close" onclick="UI.closeModal()">✕</button>
            </div>
            <form id="form-edit-product" onsubmit="ShoppingVault.handleEditSubmit(event, '${item.id}')">
                <div class="form-group">
                    <label>Product Name *</label>
                    <input type="text" id="shop-name" autocomplete="off" required value="${item.name.replace(/"/g, '&quot;')}">
                </div>
                <div class="form-group">
                    <label>Price</label>
                    <div style="display:flex; gap:8px;">
                        <select id="shop-currency" class="glass-input" style="width:68px; padding:8px 6px; font-size:15px; color:var(--text-primary); text-align:center; flex-shrink:0;">
                            <option value="₹" ${item.currency === '₹' || !item.currency ? 'selected' : ''}>₹</option>
                            <option value="$" ${item.currency === '$' ? 'selected' : ''}>$</option>
                            <option value="€" ${item.currency === '€' ? 'selected' : ''}>€</option>
                            <option value="£" ${item.currency === '£' ? 'selected' : ''}>£</option>
                            <option value="¥" ${item.currency === '¥' ? 'selected' : ''}>¥</option>
                        </select>
                        <input type="number" step="0.01" id="shop-price" value="${item.price || ''}" style="flex:1;">
                    </div>
                </div>
                <div class="form-group">
                    <label>Link (URL)</label>
                    <input type="text" id="shop-url" value="${item.url || ''}" placeholder="https://..." onblur="ShoppingVault.fetchImageFromURL(this.value)">
                </div>

                <div class="form-group" style="margin-bottom:10px;">
                    <label style="font-size:12px;">Category</label>
                    <div style="display:flex; flex-wrap:wrap; gap:5px; margin-top:4px;">
                        ${[['👗','Clothes'],['⌚','Watches'],['👟','Shoes'],['💄','Beauty']].map(([ic,s]) => `<button type="button" data-val="${s}" onclick="ShoppingVault._chipSelect(this,'shop-category','rgba(181,128,255,0.18)')" style="padding:3px 10px; border-radius:16px; border:1px solid rgba(255,255,255,0.12); background:${(item.category||'')===s?'rgba(181,128,255,0.18)':'transparent'}; color:var(--text-secondary); font-size:12px; cursor:pointer;">${ic} ${s}</button>`).join('')}
                    </div>
                    <input type="text" id="shop-category" value="${item.category || ''}" style="display:none;">
                </div>
                <div class="form-group" style="margin-bottom:10px;">
                    <label style="font-size:12px;">Size</label>
                    <div style="display:flex; flex-wrap:wrap; gap:5px; margin-top:4px;">
                        ${['XS','S','M','L','XL','XXL'].map(s => `<button type="button" data-val="${s}" onclick="ShoppingVault._chipSelect(this,'shop-size','rgba(50,173,230,0.18)')" style="padding:3px 10px; border-radius:16px; border:1px solid rgba(255,255,255,0.12); background:${(item.size||'')===s?'rgba(50,173,230,0.18)':'transparent'}; color:var(--text-secondary); font-size:12px; cursor:pointer;">${s}</button>`).join('')}
                    </div>
                    <input type="text" id="shop-size" value="${item.size || ''}" style="display:none;">
                </div>
                <div class="form-group" style="margin-bottom:14px;">
                    <label style="font-size:12px;">Fit / Length</label>
                    <div style="display:flex; flex-wrap:wrap; gap:5px; margin-top:4px;">
                        ${['Regular','Slim','Loose','28"','30"','32"','34"','36"'].map(s => `<button type="button" data-val="${s}" onclick="ShoppingVault._chipSelect(this,'shop-fit','rgba(52,199,89,0.18)')" style="padding:3px 10px; border-radius:16px; border:1px solid rgba(255,255,255,0.12); background:${(item.fit||'')===s?'rgba(52,199,89,0.18)':'transparent'}; color:var(--text-secondary); font-size:12px; cursor:pointer;">${s}</button>`).join('')}
                    </div>
                    <input type="text" id="shop-fit" value="${item.fit || ''}" style="display:none;">
                </div>
                <button type="submit" class="btn-primary">Update Product</button>
            </form>
        `;
    },
    
    handleEditSubmit(e, id) {
        e.preventDefault();
        const autoImageInput = document.getElementById('shop-auto-image');
        
        let urlVal = document.getElementById('shop-url').value.trim();
        if (urlVal && !/^https?:\/\//i.test(urlVal)) {
            urlVal = urlVal.replace(/^https?\s*:?\/?\/?\s*/i, '');
            urlVal = 'https://' + urlVal;
        }
        
        const updates = {
            name: document.getElementById('shop-name').value,
            price: document.getElementById('shop-price').value,
            currency: document.getElementById('shop-currency').value,
            url: urlVal,
            category: document.getElementById('shop-category').value,
            size: document.getElementById('shop-size').value,
            fit: document.getElementById('shop-fit').value
        };
        if (autoImageInput && autoImageInput.value) {
            updates.image = autoImageInput.value;
        }
        VaultStorage.update('shopping', id, updates);
        window.UI.closeModal();
        window.UI.showToast('Updated successfully ✅');
        if (AppState.get().currentView === 'shopping') {
            window.App.renderCurrentView();
        }
    },
    getAddFormHTML() {
        return `
            <div class="modal-header">
                <h3>Add Product</h3>
                <button class="modal-close" onclick="UI.closeModal()">✕</button>
            </div>
            <form id="form-add-product" onsubmit="ShoppingVault.handleSubmit(event)">
                <div class="form-group">
                    <label>Product Name *</label>
                    <input type="text" id="shop-name" autocomplete="off" required placeholder="e.g. Sony WH-1000XM5">
                </div>
                <div class="form-group">
                    <label>Price</label>
                    <div style="display:flex; gap:8px;">
                        <select id="shop-currency" class="glass-input" style="width:68px; padding:8px 6px; font-size:15px; color:var(--text-primary); text-align:center; flex-shrink:0;">
                            <option value="₹" selected>₹</option>
                            <option value="$">$</option>
                            <option value="€">€</option>
                            <option value="£">£</option>
                            <option value="¥">¥</option>
                        </select>
                        <input type="number" step="0.01" id="shop-price" placeholder="349.99" style="flex:1;">
                    </div>
                </div>
                <div class="form-group">
                    <label>Link (URL)</label>
                    <input type="text" id="shop-url" placeholder="https://..." onblur="ShoppingVault.fetchImageFromURL(this.value)">
                </div>

                <div class="form-group" style="margin-bottom:10px;">
                    <label style="font-size:12px;">Category</label>
                    <div style="display:flex; flex-wrap:wrap; gap:5px; margin-top:4px;">
                        ${[['👗','Clothes'],['⌚','Watches'],['👟','Shoes'],['💄','Beauty']].map(([ic,s]) => `<button type="button" data-val="${s}" onclick="ShoppingVault._chipSelect(this,'shop-category','rgba(181,128,255,0.18)')" style="padding:3px 10px; border-radius:16px; border:1px solid rgba(255,255,255,0.12); background:transparent; color:var(--text-secondary); font-size:12px; cursor:pointer;">${ic} ${s}</button>`).join('')}
                    </div>
                    <input type="text" id="shop-category" style="display:none;">
                </div>
                <div class="form-group" style="margin-bottom:10px;">
                    <label style="font-size:12px;">Size</label>
                    <div style="display:flex; flex-wrap:wrap; gap:5px; margin-top:4px;">
                        ${['XS','S','M','L','XL','XXL'].map(s => `<button type="button" data-val="${s}" onclick="ShoppingVault._chipSelect(this,'shop-size','rgba(50,173,230,0.18)')" style="padding:3px 10px; border-radius:16px; border:1px solid rgba(255,255,255,0.12); background:transparent; color:var(--text-secondary); font-size:12px; cursor:pointer;">${s}</button>`).join('')}
                    </div>
                    <input type="text" id="shop-size" style="display:none;">
                </div>
                <div class="form-group" style="margin-bottom:14px;">
                    <label style="font-size:12px;">Fit / Length</label>
                    <div style="display:flex; flex-wrap:wrap; gap:5px; margin-top:4px;">
                        ${['Regular','Slim','Loose','28"','30"','32"','34"','36"'].map(s => `<button type="button" data-val="${s}" onclick="ShoppingVault._chipSelect(this,'shop-fit','rgba(52,199,89,0.18)')" style="padding:3px 10px; border-radius:16px; border:1px solid rgba(255,255,255,0.12); background:transparent; color:var(--text-secondary); font-size:12px; cursor:pointer;">${s}</button>`).join('')}
                    </div>
                    <input type="text" id="shop-fit" style="display:none;">
                </div>
                <button type="submit" class="btn-primary">Save Product</button>
            </form>
        `;
    },
    handleSubmit(e) {
        e.preventDefault();
        const autoImageInput = document.getElementById('shop-auto-image');
        
        let urlVal = document.getElementById('shop-url').value.trim();
        if (urlVal && !/^https?:\/\//i.test(urlVal)) {
            urlVal = urlVal.replace(/^https?\s*:?\/?\/?\s*/i, '');
            urlVal = 'https://' + urlVal;
        }

        const item = {
            name: document.getElementById('shop-name').value,
            price: document.getElementById('shop-price').value,
            currency: document.getElementById('shop-currency').value,
            url: urlVal,
            image: autoImageInput ? autoImageInput.value : null,
            category: document.getElementById('shop-category').value,
            size: document.getElementById('shop-size').value,
            fit: document.getElementById('shop-fit').value,
            details: [document.getElementById('shop-category').value, document.getElementById('shop-size').value, document.getElementById('shop-fit').value].filter(Boolean).join(' · ')
        };
        VaultStorage.add('shopping', item);
        window.UI.closeModal();
        window.UI.showToast('Saved successfully ✅');
        if (AppState.get().currentView === 'shopping') {
            window.App.renderCurrentView();
        }
    },

    async fetchImageFromURL(rawUrl) {
        if (!rawUrl) return;
        let url = rawUrl.trim();
        if (!url.startsWith('http')) url = 'https://' + url;
        
        window.UI.showToast('Fetching product details...', 1000);
        
        try {
            let title = '';
            let imgUrl = '';
            let publisher = '';
            try { publisher = new URL(url).hostname.replace('www.', ''); } catch(e) {}
            
            // Try Microlink first
            try {
                const res = await fetch(`https://api.microlink.io/?url=${encodeURIComponent(url)}`);
                const data = await res.json();
                if (data && data.status === 'success' && data.data) {
                    if (data.data.title) title = data.data.title;
                    if (data.data.image && data.data.image.url) imgUrl = data.data.image.url;
                    if (data.data.publisher) publisher = data.data.publisher;
                }
            } catch(e) {
                console.log("Microlink failed, trying fallback...");
            }
            
            // Fallback to CORS proxy + DOMParser
            if (!title && !imgUrl) {
                try {
                    const res = await fetch(`https://api.allorigins.win/get?url=${encodeURIComponent(url)}`);
                    const data = await res.json();
                    if (data.contents) {
                        const parser = new DOMParser();
                        const doc = parser.parseFromString(data.contents, "text/html");
                        
                        const ogTitle = doc.querySelector('meta[property="og:title"]') || doc.querySelector('meta[name="title"]');
                        if (ogTitle) title = ogTitle.content;
                        else title = doc.title;
                        
                        const ogImage = doc.querySelector('meta[property="og:image"]') || doc.querySelector('meta[name="twitter:image"]');
                        if (ogImage) imgUrl = ogImage.content;
                    }
                } catch(e) {
                    console.log("Fallback failed");
                }
            }
            
            // Ultimate fallback for strict sites (like Myntra)
            if (!title) {
                try {
                    const pathname = new URL(url).pathname;
                    const segments = pathname.split('/').filter(s => s.length > 0 && isNaN(s) && s !== 'buy');
                    if (segments.length > 0) {
                        let lastSegment = segments[segments.length - 1];
                        title = lastSegment.replace(/-/g, ' ').replace(/\\b\\w/g, l => l.toUpperCase());
                    }
                } catch(e) {}
            }
            
            let isFavicon = false;
            // Fallback to Store Logo if Product Image is completely blocked
            if (!imgUrl) {
                try {
                    imgUrl = `https://www.google.com/s2/favicons?domain=${new URL(url).hostname}&sz=128`;
                    isFavicon = true;
                } catch(e) {}
            }
            
            if (title || imgUrl) {
                // Auto-fill Product Name if empty
                const nameInput = document.getElementById('shop-name');
                if (nameInput && !nameInput.value && title) {
                    nameInput.value = title;
                }
                
                // Store image URL secretly
                if (imgUrl) {
                    let hiddenInput = document.getElementById('shop-auto-image');
                    if (!hiddenInput) {
                        hiddenInput = document.createElement('input');
                        hiddenInput.type = 'hidden';
                        hiddenInput.id = 'shop-auto-image';
                        const formAdd = document.getElementById('form-add-product');
                        const formEdit = document.getElementById('form-edit-product');
                        if (formAdd) formAdd.appendChild(hiddenInput);
                        if (formEdit) formEdit.appendChild(hiddenInput);
                    }
                    hiddenInput.value = imgUrl;
                }
                
                // Create Rich Link Preview Box
                let previewContainer = document.getElementById('shop-link-preview');
                if (!previewContainer) {
                    previewContainer = document.createElement('div');
                    previewContainer.id = 'shop-link-preview';
                    previewContainer.style = "margin-top:12px; background:var(--surface); border:var(--glass-border); border-radius:12px; overflow:hidden; display:flex; height:100px; box-shadow:var(--shadow-sm); transition:all 0.3s ease;";
                    
                    const urlInput = document.getElementById('shop-url');
                    if(urlInput) urlInput.parentNode.appendChild(previewContainer);
                }
                
                previewContainer.innerHTML = `
                    ${imgUrl ? `<img src="${imgUrl}" style="width:100px; height:100px; object-fit:${isFavicon ? 'contain' : 'cover'}; padding:${isFavicon ? '16px' : '0'}; border-right:var(--glass-border); flex-shrink:0;">` : ''}
                    <div style="padding:12px; display:flex; flex-direction:column; justify-content:center; overflow:hidden;">
                        <div style="font-weight:600; font-size:14px; color:var(--text-primary); margin-bottom:4px; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; text-overflow:ellipsis; line-height:1.4;">${title || 'Product Link'}</div>
                        <div style="font-size:12px; color:var(--text-tertiary); display:flex; align-items:center; gap:4px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
                            <span style="opacity:0.6;">🔗</span> ${publisher}
                        </div>
                        ${isFavicon ? `<div style="font-size:10px; color:var(--accent-cyan); margin-top:4px;">Product photo blocked by store</div>` : ''}
                    </div>
                `;
                
                window.UI.showToast(isFavicon ? 'Store details fetched! ✨' : 'Product details fetched! ✨');
            } else {
                window.UI.showToast('Could not extract details for this link.', 2000);
            }
        } catch (e) {
            console.error('Failed to fetch details', e);
            window.UI.showToast('Failed to fetch details.', 2000);
        }
    },

};
