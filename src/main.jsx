import React, { useEffect, useMemo, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { DELIVERY_FEE, PIZZAS, SIZES, formatPrice, pizzaPrice } from './catalog'
import './styles.css'

const STORAGE_KEY = 'pizzariya-demo-cart-v1'
const ORDER_STORAGE_KEY = 'pizzariya-demo-orders-v1'
const ORDER_STATUSES = ['nouvelle', 'acceptee', 'preparation', 'prete', 'terminee', 'annulee']
const ORDER_STATUS_LABELS = {
  nouvelle: 'Nouvelle',
  acceptee: 'Acceptée',
  preparation: 'En préparation',
  prete: 'Prête',
  terminee: 'Terminée',
  annulee: 'Annulée',
}
const ORDER_NEXT_ACTIONS = {
  nouvelle: { status: 'acceptee', label: 'Accepter la commande' },
  acceptee: { status: 'preparation', label: 'Démarrer la préparation' },
  preparation: { status: 'prete', label: 'Marquer prête' },
  prete: { status: 'terminee', label: 'Terminer la commande' },
}
const imageUrl = (filename) => `${import.meta.env.BASE_URL}images/${filename}`

function readCart() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    if (!Array.isArray(stored)) return []
    return stored.filter((item) => (
      item && typeof item.key === 'string'
      && PIZZAS.some((pizza) => pizza.id === item.pizzaId)
      && SIZES.some((size) => size.id === item.sizeId)
      && Number.isInteger(item.quantity) && item.quantity > 0
    )).map((item) => {
      const pizza = PIZZAS.find((candidate) => candidate.id === item.pizzaId)
      return {
        ...item,
        extras: Array.isArray(item.extras)
          ? item.extras.filter((id) => pizza.extras.some((extra) => extra.id === id))
          : [],
      }
    })
  } catch {
    return []
  }
}

function cartItemPrice(item) {
  const pizza = PIZZAS.find((candidate) => candidate.id === item.pizzaId)
  return pizza ? pizzaPrice(pizza, item.sizeId, item.extras) : 0
}

function readOrders() {
  try {
    const stored = JSON.parse(localStorage.getItem(ORDER_STORAGE_KEY) || '[]')
    if (!Array.isArray(stored)) return []
    return stored
      .filter((order) => order && typeof order.id === 'string' && typeof order.reference === 'string'
        && ORDER_STATUSES.includes(order.status) && Array.isArray(order.items)
        && Number.isFinite(order.total) && !Number.isNaN(new Date(order.createdAt).getTime()))
      .sort((first, second) => new Date(second.createdAt) - new Date(first.createdAt))
  } catch {
    return []
  }
}

function formatOrderDate(date) {
  return new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(date))
}

function Icon({ name, size = 20 }) {
  const common = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }
  if (name === 'cart') return (
    <svg {...common}>
      <path d="M2.5 3.6c.8-.1 1.4.2 1.7 1l2.8 11.6c.2.6.6.9 1.3.9h10.1c.6 0 1-.3 1.2-.9l2-7.8c-4.8-.3-9.9.2-14.5-.2" />
      <path d="M7.2 8.2c4.3.2 9.1-.1 13.7.1l-1.8 7c-3.7-.1-7.3.2-10.9 0L7.2 8.2Z" />
      <path d="m8.3 10.6 11.8.1M8.9 13l10.5.1M11.6 8.3l.5 6.9m4-6.9-.5 6.9" />
      <path d="M10 18.2a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4Zm7.2 0a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4Z" />
    </svg>
  )
  if (name === 'arrow') return <svg {...common}><path d="M4 12h15" /><path d="m13 6 6 6-6 6" /></svg>
  if (name === 'close') return <svg {...common}><path d="m6 6 12 12M18 6 6 18" /></svg>
  if (name === 'plus') return <svg {...common}><path d="M12 5v14M5 12h14" /></svg>
  if (name === 'minus') return <svg {...common}><path d="M5 12h14" /></svg>
  if (name === 'pin') return <svg {...common}><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></svg>
  if (name === 'clock') return <svg {...common}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
  return <svg {...common}><path d="m5 12 4 4L19 6" /></svg>
}

function Brand({ footer = false, href = '#accueil', onClick }) {
  return (
    <a className={`brand${footer ? ' brand--footer' : ''}`} href={href} onClick={onClick} aria-label="Pizzariya, accueil">
      <span className="brand-mark" aria-hidden="true"><span /><span /><span /><span /></span>
      <span className="brand-name">Pizzariya<span className="brand-dot">.</span></span>
    </a>
  )
}

function Dialog({ titleId, closeRef, onClose, children, className = '' }) {
  const dialogRef = useRef(null)
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  useEffect(() => {
    const previousFocus = document.activeElement
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()

    function onKeyDown(event) {
      if (event.key === 'Escape') {
        event.preventDefault()
        onCloseRef.current()
        return
      }
      if (event.key !== 'Tab' || !dialogRef.current) return
      const focusable = [...dialogRef.current.querySelectorAll('button:not([disabled]), input:not([disabled]), [href], [tabindex]:not([tabindex="-1"])')]
        .filter((element) => element.getAttribute('aria-hidden') !== 'true')
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last?.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first?.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus()
    }
  }, [closeRef])

  return (
    <div className="dialog-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section ref={dialogRef} className={`dialog ${className}`} role="dialog" aria-modal="true" aria-labelledby={titleId}>
        {children}
      </section>
    </div>
  )
}

function PizzaCard({ pizza, onCustomize }) {
  return (
    <article className="pizza-card">
      <div className="pizza-card-image-wrap">
        <img className="pizza-card-image" src={imageUrl(pizza.image)} alt={`Pizza ${pizza.name} fraîchement préparée`} loading="lazy" />
        <span className="pizza-category">{pizza.category}</span>
      </div>
      <div className="pizza-card-content">
        <h3>{pizza.name}</h3>
        <p className="pizza-description">{pizza.description}</p>
        <p className="pizza-ingredients">{pizza.ingredients}</p>
        <p className="pizza-price"><span>Dès</span><strong>{formatPrice(pizza.prices.classique)}</strong></p>
        <button className="button button--outline button--full" type="button" onClick={(event) => onCustomize(pizza, event.currentTarget)}>
          Personnaliser <Icon name="arrow" size={17} />
        </button>
      </div>
    </article>
  )
}

function CustomizeDialog({ pizza, onClose, onAdd }) {
  const closeRef = useRef(null)
  const [sizeId, setSizeId] = useState('classique')
  const [extras, setExtras] = useState([])
  const total = pizzaPrice(pizza, sizeId, extras)

  const toggleExtra = (id) => setExtras((current) => current.includes(id)
    ? current.filter((extraId) => extraId !== id)
    : [...current, id])

  return (
    <Dialog titleId="customize-title" closeRef={closeRef} onClose={onClose} className="customize-dialog">
      <div className="dialog-heading">
        <div><span className="eyebrow">À votre façon</span><h2 id="customize-title">Personnaliser</h2></div>
        <button ref={closeRef} className="icon-button" type="button" onClick={onClose} aria-label="Fermer la personnalisation"><Icon name="close" /></button>
      </div>
      <div className="customize-product">
        <img src={imageUrl(pizza.image)} alt="" />
        <div><span className="eyebrow">{pizza.category}</span><h3>{pizza.name}</h3><p>{pizza.ingredients}</p></div>
      </div>
      <fieldset className="option-fieldset">
        <legend>Choisissez votre taille</legend>
        <div className="size-options">
          {SIZES.map((size) => (
            <label key={size.id} className={`size-option${sizeId === size.id ? ' is-selected' : ''}`}>
              <input type="radio" name="pizza-size" value={size.id} checked={sizeId === size.id} onChange={() => setSizeId(size.id)} />
              <span className="size-option-check" aria-hidden="true" />
              <span className="size-option-copy"><strong>{size.label}</strong><small>{size.diameter}</small></span>
              <span className="size-option-price">{formatPrice(pizza.prices[size.id])}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset className="option-fieldset extras-fieldset">
        <legend>Un petit supplément ? <span>Au choix</span></legend>
        <div className="extras-list">
          {pizza.extras.map((extra) => {
            const selected = extras.includes(extra.id)
            return (
              <button key={extra.id} className={`extra-option${selected ? ' is-selected' : ''}`} type="button" aria-pressed={selected} onClick={() => toggleExtra(extra.id)}>
                <span className="extra-check"><Icon name="check" size={14} /></span>
                <span>{extra.name}</span>
                <strong>+ {formatPrice(extra.price)}</strong>
              </button>
            )
          })}
        </div>
      </fieldset>
      <button className="button button--primary button--full customize-add" type="button" onClick={() => onAdd({ pizza, sizeId, extras, total })}>
        <span>Ajouter au panier</span><strong>{formatPrice(total)}</strong>
      </button>
    </Dialog>
  )
}

function CartDialog({ items, onClose, onQuantity, onRemove, onConfirm, order, onFinish }) {
  const closeRef = useRef(null)
  const [fulfillment, setFulfillment] = useState('emporter')
  const subtotal = items.reduce((total, item) => total + cartItemPrice(item) * item.quantity, 0)
  const deliveryFee = fulfillment === 'livraison' && items.length ? DELIVERY_FEE : 0

  return (
    <Dialog titleId="cart-title" closeRef={closeRef} onClose={onClose} className="cart-dialog">
      {order ? (
        <>
          <div className="dialog-heading">
            <div><span className="eyebrow">Tout est prêt</span><h2 id="cart-title">Merci !</h2></div>
            <button ref={closeRef} className="icon-button" type="button" onClick={onFinish} aria-label="Fermer la confirmation"><Icon name="close" /></button>
          </div>
          <div className="order-success">
            <span className="success-stamp"><Icon name="check" size={25} /></span>
            <h3>Commande de démonstration confirmée</h3>
            <p>Votre commande <strong>{order.reference}</strong> est en préparation fictive.</p>
            <span className="order-time"><Icon name="clock" size={18} /> Prête dans environ {order.fulfillment === 'livraison' ? '40' : '25'} minutes</span>
          </div>
          <div className="order-recap">
            <div className="recap-heading"><h3>Votre récapitulatif</h3><span>{order.fulfillment === 'livraison' ? 'Livraison' : 'À emporter'}</span></div>
            {order.items.map((item) => (
              <div className="recap-line" key={item.key}>
                <span><strong>{item.quantity} × {item.name}</strong><small>{item.size}{item.extras.length ? ` · ${item.extras.join(', ')}` : ''}</small></span>
                <strong>{formatPrice(item.price * item.quantity)}</strong>
              </div>
            ))}
            {order.deliveryFee > 0 && <div className="recap-line"><span>Livraison</span><strong>{formatPrice(order.deliveryFee)}</strong></div>}
            <div className="recap-total"><span>Total simulé</span><strong>{formatPrice(order.total)}</strong></div>
          </div>
          <p className="demo-note">Aucun paiement ni donnée personnelle n’a été demandé.</p>
          <button className="button button--primary button--full" type="button" onClick={onFinish}>Terminer</button>
        </>
      ) : (
        <>
          <div className="dialog-heading">
            <div><span className="eyebrow">Un peu de bonheur</span><h2 id="cart-title">Votre panier <span className="cart-heading-count">({items.reduce((sum, item) => sum + item.quantity, 0)})</span></h2></div>
            <button ref={closeRef} className="icon-button" type="button" onClick={onClose} aria-label="Fermer le panier"><Icon name="close" /></button>
          </div>
          {!items.length ? (
            <div className="empty-cart">
              <span className="empty-cart-mark" aria-hidden="true">✳</span>
              <h3>Votre panier vous attend</h3>
              <p>Choisissez une pizza et composez-la à votre goût.</p>
              <a className="button button--primary button--full" href="#menu" onClick={onClose}>Voir les pizzas <Icon name="arrow" size={17} /></a>
            </div>
          ) : (
            <>
              <div className="cart-items" aria-label="Articles du panier">
                {items.map((item) => {
                  const pizza = PIZZAS.find((candidate) => candidate.id === item.pizzaId)
                  const size = SIZES.find((candidate) => candidate.id === item.sizeId)
                  const extras = pizza.extras.filter((extra) => item.extras.includes(extra.id))
                  return (
                    <article className="cart-item" key={item.key}>
                      <img src={imageUrl(pizza.image)} alt="" />
                      <div className="cart-item-main">
                        <div className="cart-item-heading"><h3>{pizza.name}</h3><strong>{formatPrice(cartItemPrice(item) * item.quantity)}</strong></div>
                        <p>{size.label} · {size.diameter}</p>
                        {extras.length > 0 && <p className="cart-extras">+ {extras.map((extra) => extra.name).join(', ')}</p>}
                        <div className="cart-item-bottom">
                          <div className="quantity-control" aria-label={`Quantité de ${pizza.name}`}>
                            <button type="button" aria-label={`Retirer un ${pizza.name}`} onClick={() => onQuantity(item.key, item.quantity - 1)}><Icon name="minus" size={15} /></button>
                            <span aria-live="polite">{item.quantity}</span>
                            <button type="button" aria-label={`Ajouter un ${pizza.name}`} onClick={() => onQuantity(item.key, item.quantity + 1)}><Icon name="plus" size={15} /></button>
                          </div>
                          <button className="remove-button" type="button" onClick={() => onRemove(item.key)}>Retirer</button>
                        </div>
                      </div>
                    </article>
                  )
                })}
              </div>
              <fieldset className="fulfillment-fieldset">
                <legend>Comment la déguster ?</legend>
                <div className="fulfillment-options">
                  <button className={`fulfillment-option${fulfillment === 'emporter' ? ' is-selected' : ''}`} type="button" aria-pressed={fulfillment === 'emporter'} onClick={() => setFulfillment('emporter')}>
                    <span className="fulfillment-icon">↗</span><span><strong>À emporter</strong><small>Prête dans 25 min</small></span>
                  </button>
                  <button className={`fulfillment-option${fulfillment === 'livraison' ? ' is-selected' : ''}`} type="button" aria-pressed={fulfillment === 'livraison'} onClick={() => setFulfillment('livraison')}>
                    <span className="fulfillment-icon"><Icon name="pin" size={18} /></span><span><strong>Livraison</strong><small>Environ 40 min</small></span>
                  </button>
                </div>
              </fieldset>
              <div className="cart-totals">
                <div><span>Sous-total</span><strong>{formatPrice(subtotal)}</strong></div>
                <div><span>Livraison</span><strong>{deliveryFee ? formatPrice(deliveryFee) : 'Offerte'}</strong></div>
                <div className="cart-grand-total"><span>Total</span><strong>{formatPrice(subtotal + deliveryFee)}</strong></div>
              </div>
              <button className="button button--primary button--full checkout-button" type="button" onClick={() => onConfirm({ fulfillment, subtotal, deliveryFee })}>
                <span>Simuler la commande</span><strong>{formatPrice(subtotal + deliveryFee)}</strong>
              </button>
              <p className="checkout-caption">Sans compte · Simulation dans le navigateur</p>
            </>
          )}
        </>
      )}
    </Dialog>
  )
}

function AdminOrderCard({ order, onSetStatus }) {
  const nextAction = ORDER_NEXT_ACTIONS[order.status]
  const isActive = !['terminee', 'annulee'].includes(order.status)

  return (
    <article className="admin-order-card">
      <div className="admin-ticket-label"><span aria-hidden="true">✳</span> Pizzariya <i /> Ticket de commande</div>
      <div className="admin-order-head">
        <div className="admin-order-identity">
          <strong>{order.reference}</strong>
          <time dateTime={order.createdAt}>{formatOrderDate(order.createdAt)}</time>
        </div>
        <span className={`order-status order-status--${order.status}`}>
          <span aria-hidden="true" />{ORDER_STATUS_LABELS[order.status]}
        </span>
      </div>
      <div className="admin-order-meta">
        <span>{order.fulfillment === 'livraison' ? 'Livraison' : 'À emporter'}</span>
        <span>{order.items.reduce((count, item) => count + item.quantity, 0)} article{order.items.reduce((count, item) => count + item.quantity, 0) > 1 ? 's' : ''}</span>
      </div>
      <div className="admin-order-lines">
        {order.items.map((item) => (
          <div className="admin-order-line" key={item.key}>
            <span><strong>{item.quantity} × {item.name}</strong><small>{item.size}{item.extras.length ? ` · ${item.extras.join(', ')}` : ''}</small></span>
            <strong>{formatPrice(item.price * item.quantity)}</strong>
          </div>
        ))}
        {order.deliveryFee > 0 && <div className="admin-order-line admin-delivery-line"><span>Livraison</span><strong>{formatPrice(order.deliveryFee)}</strong></div>}
      </div>
      <div className="admin-order-footer">
        <div className="admin-order-total"><span>Total</span><strong>{formatPrice(order.total)}</strong></div>
        <div className="admin-order-actions">
          {order.status === 'nouvelle' && <button className="admin-refuse-button" type="button" onClick={() => onSetStatus(order.id, 'annulee')}>Refuser</button>}
          {nextAction && <button className="button button--primary admin-action-button" type="button" onClick={() => onSetStatus(order.id, nextAction.status)}>{nextAction.label}</button>}
          {isActive && order.status !== 'nouvelle' && <button className="admin-refuse-button" type="button" onClick={() => onSetStatus(order.id, 'annulee')}>Annuler</button>}
          {!isActive && <span className="admin-order-closed">Commande clôturée</span>}
        </div>
      </div>
    </article>
  )
}

function AdminPanel({ orders, onSetStatus, onReturnShop }) {
  const [filter, setFilter] = useState('active')
  const activeOrders = orders.filter((order) => !['terminee', 'annulee'].includes(order.status))
  const historyOrders = orders.filter((order) => ['terminee', 'annulee'].includes(order.status))
  const waitingCount = orders.filter((order) => order.status === 'nouvelle').length
  const preparationCount = orders.filter((order) => ['acceptee', 'preparation', 'prete'].includes(order.status)).length
  const today = new Date().toDateString()
  const todayCount = orders.filter((order) => new Date(order.createdAt).toDateString() === today).length
  const visibleOrders = filter === 'active' ? activeOrders : historyOrders

  return (
    <div className="admin-app">
      <header className="admin-header">
        <div className="page-shell admin-header-inner">
          <Brand href="#accueil" onClick={(event) => { event.preventDefault(); onReturnShop() }} />
          <div className="admin-header-actions">
            <span className="admin-mode-badge"><span /> Mode démonstration</span>
            <button className="button button--outline admin-return-button" type="button" onClick={onReturnShop}>Retour à la boutique <Icon name="arrow" size={16} /></button>
          </div>
        </div>
      </header>
      <main className="page-shell admin-main">
        <div className="admin-intro">
          <p className="eyebrow"><span className="eyebrow-dot" /> Espace équipe</p>
          <h1>Demandes de commande</h1>
          <p>Suivez les commandes reçues et faites avancer leur préparation.</p>
        </div>
        <section className="admin-stats" aria-label="Résumé des commandes">
          <article className="admin-stat-card"><span className="admin-stat-icon admin-stat-icon--tomato">↘</span><div><span>À accepter</span><strong>{waitingCount}</strong></div></article>
          <article className="admin-stat-card"><span className="admin-stat-icon admin-stat-icon--olive"><Icon name="clock" size={20} /></span><div><span>En préparation</span><strong>{preparationCount}</strong></div></article>
          <article className="admin-stat-card"><span className="admin-stat-icon admin-stat-icon--cream"><Icon name="cart" size={20} /></span><div><span>Aujourd’hui</span><strong>{todayCount}</strong></div></article>
        </section>
        <section className="admin-orders-panel" aria-labelledby="admin-orders-title">
          <div className="admin-orders-heading">
            <div><span className="eyebrow">Le four est chaud</span><h2 id="admin-orders-title">Commandes</h2></div>
            <div className="admin-order-tabs" role="group" aria-label="Filtrer les commandes">
              <button className={filter === 'active' ? 'is-selected' : ''} type="button" aria-pressed={filter === 'active'} onClick={() => setFilter('active')}>En cours <span>{activeOrders.length}</span></button>
              <button className={filter === 'history' ? 'is-selected' : ''} type="button" aria-pressed={filter === 'history'} onClick={() => setFilter('history')}>Historique <span>{historyOrders.length}</span></button>
            </div>
          </div>
          {visibleOrders.length ? (
            <div className="admin-orders-grid">
              {visibleOrders.map((order) => <AdminOrderCard key={order.id} order={order} onSetStatus={onSetStatus} />)}
            </div>
          ) : (
            <div className="admin-empty-state">
              <span className="admin-empty-icon"><Icon name="cart" size={25} /></span>
              <h3>{filter === 'active' ? 'Aucune demande en cours' : 'Pas encore d’historique'}</h3>
              <p>{filter === 'active' ? 'Les nouvelles commandes apparaîtront ici dès leur envoi.' : 'Les commandes terminées ou annulées apparaîtront ici.'}</p>
              {filter === 'active' && <button className="button button--primary" type="button" onClick={onReturnShop}>Passer une commande test <Icon name="arrow" size={17} /></button>}
            </div>
          )}
        </section>
        <p className="admin-local-note">Les commandes de démonstration sont enregistrées dans ce navigateur.</p>
      </main>
    </div>
  )
}

function App() {
  const [cart, setCart] = useState(readCart)
  const [orders, setOrders] = useState(readOrders)
  const [screen, setScreen] = useState(() => window.location.hash === '#admin' ? 'admin' : 'shop')
  const [selectedPizza, setSelectedPizza] = useState(null)
  const [isCartOpen, setCartOpen] = useState(false)
  const [order, setOrder] = useState(null)
  const [toast, setToast] = useState('')
  const toastTimer = useRef(null)
  const cartCount = useMemo(() => cart.reduce((total, item) => total + item.quantity, 0), [cart])
  const cartTotal = useMemo(() => cart.reduce((total, item) => total + cartItemPrice(item) * item.quantity, 0), [cart])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart))
  }, [cart])

  useEffect(() => {
    localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(orders))
  }, [orders])

  useEffect(() => {
    function syncScreenFromHash() {
      setScreen(window.location.hash === '#admin' ? 'admin' : 'shop')
    }
    window.addEventListener('hashchange', syncScreenFromHash)
    window.addEventListener('popstate', syncScreenFromHash)
    return () => {
      window.removeEventListener('hashchange', syncScreenFromHash)
      window.removeEventListener('popstate', syncScreenFromHash)
    }
  }, [])

  useEffect(() => () => window.clearTimeout(toastTimer.current), [])

  function showToast(message) {
    window.clearTimeout(toastTimer.current)
    setToast(message)
    toastTimer.current = window.setTimeout(() => setToast(''), 3000)
  }

  function addToCart({ pizza, sizeId, extras, total }) {
    const size = SIZES.find((candidate) => candidate.id === sizeId)
    const key = globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`
    setCart((items) => [...items, { key, pizzaId: pizza.id, sizeId, extras, quantity: 1 }])
    setSelectedPizza(null)
    const detail = extras.length ? ` avec ${extras.length} supplément${extras.length > 1 ? 's' : ''}` : ''
    showToast(`${pizza.name} ${size.diameter}${detail} · ${formatPrice(total)} ajoutée au panier`)
  }

  function changeQuantity(key, quantity) {
    if (quantity < 1) {
      setCart((items) => items.filter((item) => item.key !== key))
      return
    }
    setCart((items) => items.map((item) => item.key === key ? { ...item, quantity } : item))
  }

  function confirmOrder({ fulfillment, subtotal, deliveryFee }) {
    const summaryItems = cart.map((item) => {
      const pizza = PIZZAS.find((candidate) => candidate.id === item.pizzaId)
      const size = SIZES.find((candidate) => candidate.id === item.sizeId)
      const extras = pizza.extras.filter((extra) => item.extras.includes(extra.id)).map((extra) => extra.name)
      return { key: item.key, name: pizza.name, size: `${size.label} · ${size.diameter}`, extras, quantity: item.quantity, price: cartItemPrice(item) }
    })
    const confirmedOrder = {
      id: globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      reference: `PZ-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: new Date().toISOString(),
      status: 'nouvelle',
      fulfillment,
      deliveryFee,
      total: subtotal + deliveryFee,
      items: summaryItems,
    }
    setOrder(confirmedOrder)
    setOrders((currentOrders) => [confirmedOrder, ...currentOrders])
    setCart([])
  }

  function navigateTo(nextScreen) {
    const nextHash = nextScreen === 'admin' ? '#admin' : '#accueil'
    if (window.location.hash !== nextHash) window.history.pushState(null, '', nextHash)
    setScreen(nextScreen)
    setSelectedPizza(null)
    setCartOpen(false)
    setOrder(null)
    window.requestAnimationFrame(() => window.scrollTo(0, 0))
  }

  function setOrderStatus(id, status) {
    setOrders((currentOrders) => currentOrders.map((savedOrder) => savedOrder.id === id ? { ...savedOrder, status } : savedOrder))
  }

  function finishOrder() {
    setOrder(null)
    setCartOpen(false)
    showToast('Merci d’avoir essayé Pizzariya !')
  }

  function openCart() {
    setOrder(null)
    setCartOpen(true)
  }

  if (screen === 'admin') {
    return <AdminPanel orders={orders} onSetStatus={setOrderStatus} onReturnShop={() => navigateTo('shop')} />
  }

  return (
    <>
      <header className="site-header" id="accueil">
        <div className="header-inner page-shell">
          <Brand />
          <nav className="main-nav" aria-label="Navigation principale">
            <a href="#menu">Le menu</a>
            <a href="#maison">Notre maison</a>
            <a href="#infos">Nous trouver</a>
          </nav>
          <button className="header-admin" type="button" onClick={() => navigateTo('admin')} aria-label={`Ouvrir l’administration, ${orders.filter((savedOrder) => savedOrder.status === 'nouvelle').length} nouvelle${orders.filter((savedOrder) => savedOrder.status === 'nouvelle').length === 1 ? '' : 's'} commande${orders.filter((savedOrder) => savedOrder.status === 'nouvelle').length === 1 ? '' : 's'}`}>
            <span className="header-admin-long">Administration</span><span className="header-admin-short">Admin</span>
            {orders.some((savedOrder) => savedOrder.status === 'nouvelle') && <span className="header-admin-count">{orders.filter((savedOrder) => savedOrder.status === 'nouvelle').length}</span>}
          </button>
          <button className="header-cart" type="button" onClick={openCart} aria-label={`Ouvrir le panier, ${cartCount} article${cartCount > 1 ? 's' : ''}`}>
            <Icon name="cart" size={20} /><span>Mon panier</span><span className="header-cart-count" aria-hidden="true">{cartCount}</span>
          </button>
        </div>
      </header>

      <main>
        <section className="hero page-shell" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="hero-kicker"><span className="kicker-line" /> La pizza faite avec amour</p>
            <h1 id="hero-title">Un peu d’Italie,<br /><em>beaucoup</em><br className="mobile-line-break" /> de plaisir.</h1>
            <p className="hero-description">Une pâte légère, de bons produits et le temps de bien faire. Voilà notre recette du bonheur.</p>
            <div className="hero-actions">
              <a className="button button--primary" href="#menu">Voir le menu <Icon name="arrow" size={18} /></a>
              <span className="hero-note"><span className="hero-note-star">✳</span> Cuites à la commande</span>
            </div>
            <div className="hero-rating"><span className="rating-stars" aria-label="5 étoiles">★★★★★</span><span>La bonne humeur, à chaque bouchée</span></div>
          </div>
          <div className="hero-visual">
            <div className="hero-image-frame"><img src={imageUrl('pizzariya-hero.webp')} alt="Pizza artisanale à la tomate, mozzarella et basilic sortie du four" fetchPriority="high" /></div>
            <div className="hero-sticker"><span>faites avec</span><strong>amour</strong><span>depuis toujours</span><span className="sticker-heart" aria-hidden="true">♡</span></div>
            <span className="hero-scribble" aria-hidden="true">✳</span>
          </div>
          <a className="hero-scroll" href="#menu" aria-label="Défiler jusqu’au menu"><span /> Faire défiler</a>
        </section>

        <section className="menu-section" id="menu" aria-labelledby="menu-title">
          <div className="page-shell">
            <div className="menu-intro">
              <div><p className="eyebrow"><span className="eyebrow-dot" /> Tout juste sorties du four</p><h2 id="menu-title">Nos pizzas <em>maison</em></h2><p className="section-intro">Les grands classiques, préparés comme on les aime.</p></div>
              <p className="demo-disclaimer">Menu et tarifs de démonstration</p>
            </div>
            <div className="pizza-grid">
              {PIZZAS.map((pizza) => <PizzaCard key={pizza.id} pizza={pizza} onCustomize={(product) => setSelectedPizza(product)} />)}
            </div>
            <div className="menu-footnote"><span aria-hidden="true">✳</span> Chaque pizza est préparée à la commande avec une pâte maison.</div>
          </div>
        </section>

        <section className="promise-section" id="maison">
          <div className="page-shell promise-inner">
            <span className="promise-flower" aria-hidden="true">✳</span>
            <p className="eyebrow">Une histoire de bons gestes</p>
            <h2>De la pâte au sourire,<br /><em>on prend le temps.</em></h2>
            <p>Des ingrédients choisis, une pâte qui repose doucement et des pizzas faites à la minute. C’est tout simple, et c’est tout ce qu’on aime.</p>
            <a href="#menu" className="text-link">Trouver votre préférée <Icon name="arrow" size={17} /></a>
          </div>
        </section>

        <section className="visit-section page-shell" id="infos">
          <div className="visit-copy"><p className="eyebrow">On vous garde une part</p><h2>À emporter<br />ou <em>livrée chez vous.</em></h2><p>Choisissez votre pizza, faites-la vôtre et savourez. En quelques clics, c’est dans le four.</p><a className="button button--primary" href="#menu">Commander une pizza <Icon name="arrow" size={18} /></a></div>
          <div className="visit-card"><div className="visit-card-flower" aria-hidden="true">✳</div><p className="eyebrow">Pizzariya, près de chez vous</p><h3>Le four est chaud.</h3><div className="visit-detail"><Icon name="clock" size={19} /><span><strong>Tous les jours</strong><small>12 h – 23 h</small></span></div><div className="visit-detail"><Icon name="pin" size={19} /><span><strong>En livraison & à emporter</strong><small>Selon votre quartier</small></span></div><p className="demo-disclaimer">Informations de démonstration</p></div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="page-shell footer-inner"><Brand footer /><span>Fait avec amour, servi avec le sourire.</span><a href="#accueil">Retour en haut ↑</a></div>
      </footer>

      <div className="mobile-cart-bar">
        <button className="mobile-cart-button" type="button" onClick={openCart} aria-label={`Voir le panier : ${cartCount} article${cartCount > 1 ? 's' : ''}, ${formatPrice(cartTotal)}`}>
          <span className="mobile-cart-label"><Icon name="cart" size={20} /> Voir le panier <span className="mobile-cart-count" aria-hidden="true">{cartCount}</span></span>
          <strong>{formatPrice(cartTotal)}</strong>
        </button>
      </div>

      {selectedPizza && <CustomizeDialog key={selectedPizza.id} pizza={selectedPizza} onClose={() => setSelectedPizza(null)} onAdd={addToCart} />}
      {isCartOpen && <CartDialog items={cart} onClose={() => setCartOpen(false)} onQuantity={changeQuantity} onRemove={(key) => setCart((items) => items.filter((item) => item.key !== key))} onConfirm={confirmOrder} order={order} onFinish={finishOrder} />}
      <div className={`toast${toast ? ' is-visible' : ''}`} role="status" aria-live="polite"><span className="toast-check"><Icon name="check" size={15} /></span>{toast}</div>
    </>
  )
}

createRoot(document.getElementById('root')).render(<React.StrictMode><App /></React.StrictMode>)
