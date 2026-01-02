
document.addEventListener('DOMContentLoaded', function() {
    initScrollAnimations();
    initNavbarScroll();
    initCarousel();
    initFormValidation();
    initStatisticsCounter();
    initSmoothScrolling();
    initDateRestrictions();
    initCart(); 
    console.log('zaikanspice website initialized successfully');
});

function initScrollAnimations() {
    const observerOptions = { threshold: 0.1, rootMargin: '0px 0px -50px 0px' };
    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if(entry.isIntersecting){
                entry.target.classList.add('animate');
                const children = entry.target.querySelectorAll('.animate-on-scroll');
                children.forEach((child, i) => setTimeout(() => child.classList.add('animate'), i*100));
            }
        });
    }, observerOptions);

    document.querySelectorAll('.animate-on-scroll').forEach(el => observer.observe(el));
}

function initNavbarScroll() {
    const navbar = document.querySelector('.custom-navbar');
    if(!navbar) return;
    let lastScrollTop = 0;
    window.addEventListener('scroll', function() {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        navbar.classList.toggle('scrolled', scrollTop > 50);
        navbar.style.transform = scrollTop > lastScrollTop && scrollTop > 100 ? 'translateY(-100%)' : 'translateY(0)';
        lastScrollTop = scrollTop;
    });
}


function initCarousel() {
    const carousel = document.querySelector('#heroCarousel');
    if(!carousel) return;

    carousel.addEventListener('mouseenter', () => bootstrap.Carousel.getInstance(carousel)?.pause());
    carousel.addEventListener('mouseleave', () => bootstrap.Carousel.getInstance(carousel)?.cycle());

    document.addEventListener('keydown', e => {
        const instance = bootstrap.Carousel.getInstance(carousel);
        if(!instance) return;
        if(e.key === 'ArrowLeft') instance.prev();
        if(e.key === 'ArrowRight') instance.next();
    });
}

function initFormValidation() {
    const form = document.querySelector('#reservationForm');
    if(!form) return;

    form.addEventListener('submit', e => {
       
        form.classList.add('was-validated'); 
        
    });

    form.querySelectorAll('input, select, textarea').forEach(input => {
        input.addEventListener('blur', () => validateField(input));
        input.addEventListener('input', () => input.classList.contains('is-invalid') && validateField(input));
    });

    const phoneInput = form.querySelector('#phone');
    if(phoneInput) phoneInput.addEventListener('input', e => {
        let value = e.target.value.replace(/\D/g, '');
        if(value.length >= 6) value = value.slice(0,3)+'-'+value.slice(3,6)+'-'+value.slice(6,11);
        else if(value.length >= 3) value = value.slice(0,3)+'-'+value.slice(3);
        e.target.value = value;
    });
}

function validateField(field) {
    const isValid = field.checkValidity();
    field.classList.toggle('is-valid', isValid);
    field.classList.toggle('is-invalid', !isValid);
}

function initStatisticsCounter() {
    document.querySelectorAll('[data-count]').forEach(counter => {
        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if(entry.isIntersecting) animateCounter(entry.target), observer.unobserve(entry.target);
            });
        }, { threshold: 0.5 });
        observer.observe(counter);
    });
}

function animateCounter(el){
    const target = parseInt(el.dataset.count), duration=2000;
    const step = target/(duration/16); let current=0;
    const timer = setInterval(()=> {
        current += step;
        if(current >= target) current = target, clearInterval(timer);
        el.textContent = Math.floor(current).toLocaleString();
    },16);
}

function initSmoothScrolling() {
    document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener('click', e => {
            const targetId = link.getAttribute('href');
            if(targetId === '#' || targetId.length <= 1) return;
            const targetEl = document.querySelector(targetId);
            if(targetEl) e.preventDefault(), targetEl.scrollIntoView({behavior:'smooth', block:'start'});
        });
    });
}

function initDateRestrictions() {
    const dateInput = document.querySelector('#date');
    if(!dateInput) return;

    const today = new Date(), tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate()+1);
    dateInput.min = tomorrow.toISOString().split('T')[0];
    const maxDate = new Date(today); maxDate.setMonth(maxDate.getMonth()+3);
    dateInput.max = maxDate.toISOString().split('T')[0];

    dateInput.addEventListener('change', function() {
        if(new Date(this.value).getDay()===1) {
            showNotification('Sorry, we are closed on Mondays.', 'warning');
            this.value='';
        }
    });
}

function showNotification(message,type='info'){
    const toast = document.createElement('div');
    toast.className=`toast align-items-center text-white bg-${type} border-0`;
    toast.role='alert';
    toast.innerHTML=`
        <div class="d-flex">
            <div class="toast-body"><i class="fas fa-${getIconForType(type)} me-2"></i>${message}</div>
            <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
        </div>`;
    let container = document.querySelector('.toast-container');
    if(!container) container = document.createElement('div'), container.className='toast-container position-fixed top-0 end-0 p-3', document.body.appendChild(container);
    container.appendChild(toast);
    new bootstrap.Toast(toast,{autohide:true,delay:5000}).show();
    toast.addEventListener('hidden.bs.toast',()=>toast.remove());
}
function getIconForType(type){switch(type){case 'success': return 'check-circle'; case 'warning': return 'exclamation-triangle'; case 'danger': return 'exclamation-circle'; default: return 'info-circle';}}

let cart = JSON.parse(localStorage.getItem("cart")) || [];

function initCart() {
    const cartSidebar = document.getElementById("cartSidebar");
    const cartBtn = document.getElementById("cartBtn");


    if(cartBtn) {
        cartBtn.addEventListener("click", () => {
            cartSidebar?.classList.toggle("cart-open");
        });
    }

    document.addEventListener("click", function(e) {
        if(e.target.classList.contains("add-to-cart-btn")) {
            const btn = e.target;
            const card = btn.closest(".menu-item-card");
            if(!card) return;

            const nameEl = card.querySelector(".card-title");
            const priceEl = card.querySelector(".price-tag");
            if(!nameEl || !priceEl) return;

            const name = nameEl.innerText;
            const price = parseInt(priceEl.innerText.replace(/\D/g,''));
            
            addToCart(name, price);
            cartSidebar?.classList.add("cart-open");

            showNotification(`${name} added to cart!`, "success");
        }
    });

    updateCartUI();
}

function addToCart(name, price) {
    const existing = cart.find(i => i.name === name);
    if(existing) existing.qty +=1;
    else cart.push({name, price, qty:1});
    saveCart();
    updateCartUI();
}

function removeItem(index){ cart.splice(index,1); saveCart(); updateCartUI(); }
function decrementItem(index){ if(cart[index].qty>1) cart[index].qty-=1; else removeItem(index); saveCart(); updateCartUI(); }
function getTotal(){ return cart.reduce((sum,item)=>sum+item.price*item.qty,0); }
function saveCart(){ localStorage.setItem("cart", JSON.stringify(cart)); }

function updateCartUI() {
    const cartItemsDiv = document.getElementById("cartItems");
    const cartTotal = document.getElementById("cartTotal");
    const cartCount = document.getElementById("cartCount");
    
    cartItemsDiv.innerHTML = "";
    if(cart.length === 0) {
        cartItemsDiv.innerHTML = "<p>Your cart is empty</p>";
    }

    let total = 0;
    cart.forEach((item,index) => {
        total += item.price * item.qty;
        const div = document.createElement("div");
        div.className = "cart-item d-flex justify-content-between align-items-center mb-2";
        div.innerHTML = `
            <div><strong>${item.name}</strong> (x${item.qty})</div>
            <div>
                <span>RS ${item.price*item.qty}</span>
                <button class="btn btn-sm btn-secondary ms-1" onclick="decrementItem(${index})">-</button>
                <button class="btn btn-sm btn-danger ms-1" onclick="removeItem(${index})"><i class="fas fa-trash"></i></button>
            </div>
        `;
        cartItemsDiv.appendChild(div);
    });

    cartTotal.innerText = total;
    if(cartCount) cartCount.innerText = cart.length;
}

function goToCheckout() {
    if(cart.length === 0){ alert("Your cart is empty!"); return; }
    localStorage.setItem("cartCheckout", JSON.stringify(cart));
    window.location.href = "checkout.html";
}
function openCart() {
    document.getElementById("cartSidebar").classList.add("cart-open");
}

function closeCart() {
    document.getElementById("cartSidebar").classList.remove("cart-open");
}


function submitOrder() {
    if(cart.length === 0){
        alert("Your cart is empty!");
        return;
    }

    const userEmail = prompt("Please enter your email for confirmation:");

    if(!userEmail || !userEmail.includes("@")){
        alert("Please enter a valid email!");
        return;
    }

    const form = document.createElement('form');
    form.action = "https://formsubmit.co/zaid.irfan202@gmail.com";
    form.method = "POST";
    form.target = "_blank";

    form.innerHTML = `
        <input type="hidden" name="_subject" value="ZaiKa Haveli Order Confirmation">
        <input type="hidden" name="_captcha" value="false">
        <input type="hidden" name="_replyto" value="${userEmail}">
    `;

    let orderDetails = "Dear Customer,\n\nThank you for your order! Here are your order details:\n\n";
    let total = 0;
    cart.forEach(item => {
        orderDetails += `${item.name} x${item.qty} = Rs ${item.price*item.qty}\n`;
        total += item.price * item.qty;
    });
    orderDetails += `\nTotal: Rs ${total}\n\nWe will contact you soon for confirmation.`;

    form.innerHTML += `<input type="hidden" name="orderDetails" value="${orderDetails}">`;

    document.body.appendChild(form);
    form.submit();
    form.remove();

    cart = [];
    localStorage.removeItem("cart");
    updateCartUI();

    alert("Order placed! Confirmation email has been sent to you.");
}
