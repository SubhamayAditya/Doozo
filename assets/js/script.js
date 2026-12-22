(function ($, window, document) {
  "use strict";

  // Helpers
  const prefersReducedMotion = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function debounce(fn, wait) {
    let timer;
    return function () {
      const args = arguments;
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), wait);
    };
  }

  //   Header: announcement bar, footer year, scrolled state, scroll-to-top button
  function initAnnouncementBar() {
    const $msgs = $(".topHeader span");
    if ($msgs.length < 2) return;

    let index = Math.max(0, $msgs.index($msgs.filter(":visible").first()));
    let timer = null;

    function showNext() {
      const $current = $msgs.eq(index);
      index = (index + 1) % $msgs.length;
      $current.fadeOut(400, () => $msgs.eq(index).fadeIn(400));
    }

    const start = () => {
      if (!timer) timer = setInterval(showNext, 3500);
    };
    const stop = () => {
      clearInterval(timer);
      timer = null;
    };

    document.addEventListener("visibilitychange", () =>
      document.hidden ? stop() : start(),
    );
    start();
  }

  function initScrollEffects() {
    const $header = $("header");
    const $btn = $("#scrollTopBtn");
    if (!$header.length && !$btn.length) return;

    let ticking = false;

    function update() {
      const y = window.scrollY;
      $header.toggleClass("is-scrolled", y > 4);
      $btn.toggleClass("show", y > 300);
      ticking = false;
    }

    window.addEventListener(
      "scroll",
      () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(update);
      },
      { passive: true },
    );
    update();

    $btn.on("click", () => {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion() ? "auto" : "smooth",
      });
    });
  }

  //   "Come back" tab title
  function initTabTitle() {
    const originalTitle = document.title;
    const messages = ["🧢 Come back!", "Your DOOZO style is waiting 😎"];
    let index = 0;
    let timer = null;

    function stop() {
      clearInterval(timer);
      timer = null;
      document.title = originalTitle;
    }

    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) return stop();

      index = 0;
      clearInterval(timer);
      timer = setInterval(() => {
        document.title = messages[index];
        index = (index + 1) % messages.length;
      }, 1000);
    });
  }

  //   Mobile slide-in drawer
  function initDrawer() {
    const drawer = document.getElementById("mainMenu");
    const scrim = document.getElementById("menuScrim");
    const openBtn = document.getElementById("menuOpen");
    const closeBtn = document.getElementById("menuClose");
    if (!drawer || !scrim || !openBtn || !closeBtn) return;

    function setOpen(open) {
      drawer.classList.toggle("is-open", open);
      scrim.classList.toggle("is-open", open);
      document.body.classList.toggle("menu-open", open);
      openBtn.setAttribute("aria-expanded", String(open));
      openBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");

      if (open) closeBtn.focus();
      else openBtn.focus({ preventScroll: true });
    }

    const isOpen = () => drawer.classList.contains("is-open");

    openBtn.addEventListener("click", () => setOpen(true));
    closeBtn.addEventListener("click", () => setOpen(false));
    scrim.addEventListener("click", () => setOpen(false));

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && isOpen()) setOpen(false);
    });

    window.matchMedia("(min-width: 992px)").addEventListener("change", (e) => {
      if (e.matches && isOpen()) setOpen(false);
    });
  }

  //   Navbar: top-level "All caps" link navigates on desktop hover layouts
  function initNavbarLinks() {
    $(document).on(
      "click",
      '.navbar .dropdown-toggle[href="all-caps.html"]',
      function (event) {
        if (
          window.matchMedia("(min-width: 992px) and (hover: hover)").matches
        ) {
          event.preventDefault();
          event.stopPropagation();
          window.location.assign(this.href);
        }
      },
    );
  }

  //   current year, search modal focus
  function initMisc() {
    $(".currentYear").text(new Date().getFullYear());

    $(document).on("shown.bs.modal", "#searchBox", function () {
      $(this).find("input").trigger("focus");
    });
  }

  // footer current link active
  function setActiveFooterLink() {
    let currentPage = window.location.pathname.split("/").pop();
    currentPage = currentPage || "index.html";

    $(".siteFooter nav a").each(function () {
      let linkPage = $(this).attr("href").split("/").pop();

      if (linkPage === currentPage) {
        $(this).addClass("active");
        $(this).attr("aria-current", "page");
      }
    });
  }

  // promotional offer
  function initPromotionModal() {
    const promotionModal = document.getElementById("promotionModal");

    if (!promotionModal) return;

    const modalInstance = bootstrap.Modal.getOrCreateInstance(promotionModal, {
      backdrop: true,
      keyboard: true,
      focus: true,
    });

    setTimeout(function () {
      modalInstance.show();
    }, 2500);
  }

  // login modal
  function initDoozoAuth() {
    const $modal = $("#loginModal");

    $(document).on("click", "[data-auth-action]", function (e) {
      e.preventDefault();

      const action = $(this).data("auth-action");

      if (action === "register") {
        $modal.addClass("is-register");
      } else if (action === "login") {
        $modal.removeClass("is-register");
      }
    });

    $(document).on("click", ".password-toggle", function () {
      const $input = $("#" + $(this).data("target"));
      const $icon = $(this).find("i");

      const isPassword = $input.attr("type") === "password";

      $input.attr("type", isPassword ? "text" : "password");

      $icon.toggleClass("fa-eye fa-eye-slash");

      $(this).attr(
        "aria-label",
        isPassword ? "Hide password" : "Show password",
      );
    });

    function validateField($field) {
      const $input = $field.find("input").first();

      if (!$input.length) return true;

      const value = $input.val().trim();
      const name = $input.attr("name");

      let error = "";

      if ($input.attr("type") === "checkbox") {
        if ($input.prop("required") && !$input.is(":checked")) {
          error = "Please accept the terms and conditions.";
        }
      } else if ($input.prop("required") && !value) {
        error = "This field is required.";
      }

      if (!error && $input.attr("type") === "email" && value) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(value)) {
          error = "Please enter a valid email address.";
        }
      }

      if (!error && $input.attr("minlength") && value) {
        const minLength = Number($input.attr("minlength"));

        if (value.length < minLength) {
          error = `Minimum ${minLength} characters required.`;
        }
      }

      if (!error && ["firstName", "lastName"].includes(name) && value) {
        if (value.length < 2) {
          error = "Please enter at least 2 characters.";
        }
      }

      if (!error && name === "confirmPassword" && value) {
        if (value !== $("#registerPassword").val()) {
          error = "Passwords do not match.";
        }
      }

      const $error = $field.find(".field-error");

      if (error) {
        $field.removeClass("is-valid").addClass("is-invalid");

        $error.text(error);

        $input.attr("aria-invalid", "true");

        return false;
      }

      $field.removeClass("is-invalid");

      $error.text("");

      if (value || $input.attr("type") === "checkbox") {
        $field.addClass("is-valid");
      } else {
        $field.removeClass("is-valid");
      }

      $input.attr("aria-invalid", "false");

      return true;
    }

    $(document).on(
      "input change",
      "#loginForm input, #registerForm input",
      function () {
        const $field = $(this).closest(".auth-field");

        if ($field.hasClass("is-invalid") || $field.hasClass("is-valid")) {
          validateField($field);
        }

        // Revalidate confirm password
        if (this.id === "registerPassword") {
          const $confirm = $("#confirmPassword").closest(".auth-field");

          if ($("#confirmPassword").val()) {
            validateField($confirm);
          }
        }
      },
    );

    $("#loginForm, #registerForm").on("submit", function (e) {
      e.preventDefault();

      const form = this;
      const $form = $(form);

      const $fields = $form.find(".auth-field");
      const $button = $form.find(".auth-submit");
      const $message = $form.find(".auth-message");

      const isLogin = form.id === "loginForm";

      let isValid = true;

      $message.removeClass("is-success is-error").hide();

      if ($button.prop("disabled")) return;

      $fields.each(function () {
        if (!validateField($(this))) {
          isValid = false;
        }
      });

      if (!isValid) {
        $form
          .find(".is-invalid")
          .first()
          .find("input")
          .first()
          .trigger("focus");

        return;
      }

      const originalText = $button.html();

      $button.prop("disabled", true);

      $button.html(`
            <i class="fa-solid fa-spinner fa-spin"></i>
            ${isLogin ? "Logging in..." : "Creating account..."}
        `);

      setTimeout(function () {
        $button.prop("disabled", false);

        $button.html(originalText);

        $message
          .removeClass("is-error")
          .addClass("is-success")
          .html(
            `
                    <i class="fa-solid fa-circle-check"></i>
                    ${
                      isLogin
                        ? "Login successful! Welcome back to Doozo."
                        : "Account created successfully! Welcome to Doozo."
                    }
                `,
          )
          .fadeIn(200);

        form.reset();

        $fields.removeClass("is-valid is-invalid");

        $fields.find(".field-error").text("");

        $fields.find("input").removeAttr("aria-invalid");
      }, 2000);
    });

    $modal.on("hidden.bs.modal", function () {
      $modal.removeClass("is-register");

      $(this)
        .find("form")
        .each(function () {
          this.reset();

          $(this).find(".auth-field").removeClass("is-valid is-invalid");

          $(this).find(".field-error").text("");

          $(this)
            .find(".auth-message")
            .removeClass("is-success is-error")
            .hide();

          $(this).find(".auth-submit").prop("disabled", false);
        });

      $(".password-toggle").each(function () {
        const target = $(this).data("target");

        $("#" + target).attr("type", "password");

        $(this).find("i").removeClass("fa-eye-slash").addClass("fa-eye");
      });
    });
  }

  // forgot password
  function initPasswordRecovery() {
    const $emailBox = $("#recoveryEmailBox");

    const $otpBox = $("#recoveryOtpBox");
    const $successBox = $("#recoverySuccessBox");

    const $email = $("#recoveryEmail");
    const $emailError = $("#recoveryEmailError");
    const $emailBtn = $("#recoveryEmailSubmit");

    const $otpDigits = $(".recovery-otp-digit");
    const $otpError = $("#recoveryOTPError");
    const $otpBtn = $("#recoveryOTPSubmit");

    const $emailDisplay = $("#recoveryEmailDisplay");
    const $resendBtn = $("#resendRecoveryOTP");

    let resendTimer = null;
    let resendCountdown = 30;
    function buttonLoading($button, loading, loadingText, defaultText) {
      if (loading) {
        $button
          .prop("disabled", true)
          .html(
            `<i class="fa-solid fa-spinner fa-spin me-1"></i>${loadingText}`,
          );
      } else {
        $button.prop("disabled", false).html(defaultText);
      }
    }

    function validateEmail() {
      const emailValue = $.trim($email.val());
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

      $email.removeClass("is-valid is-invalid");
      $emailError.text("");

      if (!emailValue) {
        $email.addClass("is-invalid");
        $emailError.text("Please enter your email address.");
        return false;
      }

      if (!emailPattern.test(emailValue)) {
        $email.addClass("is-invalid");
        $emailError.text("Please enter a valid email address.");
        return false;
      }

      $email.addClass("is-valid");
      return true;
    }

    $email.on("input blur", function () {
      validateEmail();
    });

    $emailBtn.off("click").on("click", function (e) {
      e.preventDefault();

      if (!validateEmail()) return;

      const emailValue = $.trim($email.val());

      buttonLoading($emailBtn, true, "Sending...", "Send Verification Code");

      setTimeout(function () {
        buttonLoading($emailBtn, false, "", "Send Verification Code");

        $emailDisplay.text(emailValue);

        $emailBox.addClass("d-none");
        $otpBox.removeClass("d-none");
        $successBox.addClass("d-none");

        $otpDigits.val("").removeClass("is-filled is-invalid is-valid");
        $otpError.text("");

        $otpDigits.first().trigger("focus");

        startResendTimer();
      }, 1000);
    });

    function getOTP() {
      return $otpDigits
        .map(function () {
          return $(this).val();
        })
        .get()
        .join("");
    }

    function validateOTP() {
      const otpValue = getOTP();

      $otpDigits.removeClass("is-invalid is-valid");
      $otpError.text("");

      if (otpValue.length !== 6 || !/^\d{6}$/.test(otpValue)) {
        $otpDigits.addClass("is-invalid");
        $otpError.text("Please enter the complete 6-digit verification code.");

        return false;
      }

      $otpDigits.addClass("is-valid");
      return true;
    }

    $otpDigits.each(function (index) {
      $(this).on("input", function () {
        let value = $(this).val().replace(/\D/g, "");

        $(this).val(value.slice(-1));

        if (value.length) {
          $(this).addClass("is-filled");
          $(this).removeClass("is-invalid is-valid");

          if (index < $otpDigits.length - 1) {
            $otpDigits.eq(index + 1).trigger("focus");
          }
        } else {
          $(this).removeClass("is-filled");
        }

        $otpError.text("");
        $otpDigits.removeClass("is-invalid is-valid");
      });

      $(this).on("keydown", function (e) {
        if (e.key === "Backspace" && !$(this).val() && index > 0) {
          $otpDigits
            .eq(index - 1)
            .trigger("focus")
            .val("")
            .removeClass("is-filled");
        }

        if (e.key === "ArrowLeft" && index > 0) {
          $otpDigits.eq(index - 1).trigger("focus");
        }

        if (e.key === "ArrowRight" && index < $otpDigits.length - 1) {
          $otpDigits.eq(index + 1).trigger("focus");
        }
      });
    });

    $otpDigits.first().on("paste", function (e) {
      e.preventDefault();

      const clipboardData = e.originalEvent.clipboardData.getData("text");
      const pastedOTP = clipboardData.replace(/\D/g, "").slice(0, 6);

      $otpDigits.val("").removeClass("is-filled is-invalid is-valid");

      pastedOTP.split("").forEach(function (digit, index) {
        $otpDigits.eq(index).val(digit).addClass("is-filled");
      });

      $otpDigits.eq(Math.min(pastedOTP.length, 5)).trigger("focus");

      $otpError.text("");
    });

    $otpBtn.off("click").on("click", function (e) {
      e.preventDefault();

      if (!validateOTP()) return;

      buttonLoading($otpBtn, true, "Verifying...", "Verify Code");

      setTimeout(function () {
        buttonLoading($otpBtn, false, "", "Verify Code");

        $otpBox.addClass("d-none");
        $successBox.removeClass("d-none");

        clearInterval(resendTimer);
      }, 1000);
    });

    function startResendTimer() {
      clearInterval(resendTimer);

      resendCountdown = 30;

      $resendBtn.addClass("disabled").prop("disabled", true);

      updateResendText();

      resendTimer = setInterval(function () {
        resendCountdown--;

        updateResendText();

        if (resendCountdown <= 0) {
          clearInterval(resendTimer);

          $resendBtn
            .removeClass("disabled")
            .prop("disabled", false)
            .text("Resend Code");
        }
      }, 1000);
    }

    function updateResendText() {
      $resendBtn.text("Resend Code (" + resendCountdown + "s)");
    }

    $resendBtn.off("click").on("click", function (e) {
      e.preventDefault();

      if (resendCountdown > 0) return;

      $resendBtn
        .prop("disabled", true)
        .html('<i class="fa-solid fa-spinner fa-spin me-1"></i>Sending...');

      setTimeout(function () {
        $otpDigits.val("").removeClass("is-filled is-invalid is-valid");
        $otpError.text("");

        $resendBtn.prop("disabled", false);

        $otpDigits.first().trigger("focus");

        startResendTimer();
      }, 1000);
    });

    $email.on("keydown", function (e) {
      if (e.key === "Enter") {
        e.preventDefault();
        $emailBtn.trigger("click");
      }
    });

    $otpDigits.on("keydown", function (e) {
      if (e.key === "Enter") {
        e.preventDefault();
        $otpBtn.trigger("click");
      }
    });
  }

  //   Sliders
  function initSliders() {
    if (!$.fn.slick) return;

    const $hero = $(".heroSlider");
    if ($hero.length) {
      $hero.slick({
        dots: true,
        arrows: true,
        infinite: true,
        autoplay: true,
        autoplaySpeed: 4000,
        speed: 600,
        slidesToShow: 1,
        slidesToScroll: 1,
        adaptiveHeight: false,
        responsive: [{ breakpoint: 750, settings: { arrows: false } }],
      });
    }

    const $testimonials = $(".testimonial-slider");
    if ($testimonials.length) {
      $testimonials.slick({
        slidesToShow: 1,
        slidesToScroll: 1,
        infinite: true,
        fade: true,
        speed: 600,
        autoplay: true,
        autoplaySpeed: 6000,
        pauseOnHover: true,
        adaptiveHeight: true,
        dots: true,
        arrows: true,
        appendArrows: ".testimonial-nav",
        appendDots: ".testimonial-dots",
        prevArrow:
          '<button type="button" class="slick-prev testimonial-arrow" aria-label="Previous review"><i class="fa fa-angle-left"></i></button>',
        nextArrow:
          '<button type="button" class="slick-next testimonial-arrow" aria-label="Next review"><i class="fa fa-angle-right"></i></button>',
      });
    }
  }

  //   Video play / pause button
  function initVideoControl() {
    const video = document.querySelector(".video-section video");
    const btn = document.querySelector(".video-section .controls");
    if (!video || !btn) return;

    const icon = btn.querySelector("i");

    function sync(playing) {
      if (icon) {
        icon.classList.toggle("fa-pause", playing);
        icon.classList.toggle("fa-play", !playing);
      }
      btn.setAttribute("aria-label", playing ? "Pause video" : "Play video");
    }

    video.addEventListener("play", () => sync(true));
    video.addEventListener("playing", () => sync(true));
    video.addEventListener("pause", () => sync(false));
    video.addEventListener("ended", () => sync(false));

    btn.addEventListener("click", () => {
      if (video.paused) {
        const p = video.play();
        if (p && p.catch) p.catch(() => {});
      } else {
        video.pause();
      }
    });

    sync(!video.paused);
  }

  //   Sort dropdown icon
  function initSortIcon() {
    const $select = $("#productShort");
    const $icon = $("#sortIcon");
    if (!$select.length || !$icon.length) return;

    const DEFAULT_ICON = "fa-arrow-down-short-wide";
    const ICONS = {
      "": DEFAULT_ICON,
      "a-z": "fa-arrow-down-a-z",
      "z-a": "fa-arrow-down-z-a",
      priceHL: "fa-arrow-down-wide-short",
      priceLH: "fa-arrow-up-wide-short",
      "h-l": "fa-arrow-down-9-1",
      "l-h": "fa-arrow-down-1-9",
      recent: DEFAULT_ICON,
    };
    const ALL_ICON_CLASSES = Object.values(ICONS).join(" ");

    $select.on("change", function () {
      $icon
        .removeClass(ALL_ICON_CLASSES)
        .addClass(ICONS[this.value] || DEFAULT_ICON);
    });
  }

  //   Product gallery (vertical on desktop, horizontal on mobile)
  function initProductGallery() {
    const $gallery = $(".product-gallery");
    if (!$gallery.length) return;

    const $track = $gallery.find(".thumbnail-track");
    const $viewport = $gallery.find(".product-thumbnails");
    const $mainImage = $gallery.find("#productMainImage");
    const $prev = $gallery.find(".gallery-prev");
    const $next = $gallery.find(".gallery-next");
    const $thumbs = $track.children(".product-thumb");

    if (
      !$track.length ||
      !$viewport.length ||
      !$mainImage.length ||
      !$thumbs.length
    ) {
      return;
    }

    const DESKTOP_VISIBLE = 5;
    const MOBILE_VISIBLE = 3;
    const DESKTOP_ITEM_SIZE = 73;
    const DESKTOP_THUMB_WIDTH = 76;
    const MOBILE_MAX_WIDTH = 991;
    const ANIMATION_MS = 350;

    const total = $thumbs.length;
    let visible = DESKTOP_VISIBLE;
    let index = 0;
    let maxIndex = 0;
    let itemSize = 0;
    let gap = 10;
    let isMobile = false;
    let isAnimating = false;
    let animTimer = null;

    function updateMainImage($thumb) {
      const src = $thumb.data("image");
      if (!src) return;

      $mainImage.attr({
        src: src,
        alt: $thumb.find("img").attr("alt") || "Product image",
      });

      $thumbs.removeClass("active").attr("aria-pressed", "false");
      $thumb.addClass("active").attr("aria-pressed", "true");
    }

    function setTrackPosition(animate) {
      const offset = index * (itemSize + gap);
      $track.css({
        transition: animate ? `transform ${ANIMATION_MS}ms ease` : "none",
        transform: `translate${isMobile ? "X" : "Y"}(-${offset}px)`,
      });
    }

    function updateNavigation() {
      $prev.prop("disabled", index === 0);
      $next.prop("disabled", index >= maxIndex);
    }

    function init() {
      clearTimeout(animTimer);
      isAnimating = false;

      isMobile = window.innerWidth <= MOBILE_MAX_WIDTH;
      visible = isMobile ? MOBILE_VISIBLE : DESKTOP_VISIBLE;

      $track.css({ transition: "none", transform: "none" });
      $thumbs.css({ width: "", height: "" });
      $viewport.css({ width: "", height: "" });

      gap = parseFloat($track.css(isMobile ? "column-gap" : "row-gap")) || 10;

      if (isMobile) {
        itemSize = ($viewport.width() - gap * (visible - 1)) / visible;
        $thumbs.css({ width: itemSize + "px", height: itemSize + "px" });
        $viewport.css({ height: itemSize + "px" });
      } else {
        itemSize = DESKTOP_ITEM_SIZE;
        $thumbs.css({
          width: DESKTOP_THUMB_WIDTH + "px",
          height: itemSize + "px",
        });
        $viewport.css({
          width: DESKTOP_THUMB_WIDTH + "px",
          height: itemSize * visible + gap * (visible - 1) + "px",
        });
      }

      $prev
        .find("i")
        .toggleClass("fa-chevron-left", isMobile)
        .toggleClass("fa-chevron-up", !isMobile);
      $next
        .find("i")
        .toggleClass("fa-chevron-right", isMobile)
        .toggleClass("fa-chevron-down", !isMobile);

      $prev.attr("aria-label", "Previous product images");
      $next.attr("aria-label", "Next product images");

      maxIndex = Math.max(0, total - visible);
      index = 0;

      const hasNavigation = total > visible;
      $prev.toggle(hasNavigation);
      $next.toggle(hasNavigation);

      setTrackPosition(false);
      updateNavigation();
    }

    function move(direction) {
      if (isAnimating || !itemSize) return;

      const nextIndex = index + direction;
      if (nextIndex < 0 || nextIndex > maxIndex) return;

      index = nextIndex;
      isAnimating = true;
      setTrackPosition(true);
      updateNavigation();

      animTimer = setTimeout(() => {
        isAnimating = false;
      }, ANIMATION_MS);
    }

    $gallery.on("click", ".product-thumb", function () {
      updateMainImage($(this));
    });
    $prev.on("click", () => move(-1));
    $next.on("click", () => move(1));

    init();
    $(window).on("resize", debounce(init, 150));
  }

  //   Product info tabs (desktop) / accordion (mobile)
  function initProductTabs() {
    const tabBox = document.getElementById("product-info-tabs");
    if (!tabBox) return;

    const tabList = tabBox.querySelector(".tab-list");
    const buttons = Array.from(tabBox.querySelectorAll(".tab-button"));
    const panels = Array.from(tabBox.querySelectorAll(".tab-panel"));

    if (!tabList || !buttons.length || !panels.length) return;

    const panelFor = (name) =>
      panels.find((panel) => panel.dataset.panel === name);

    function activate(name) {
      buttons.forEach((button) => {
        const selected = button.dataset.tab === name;

        button.classList.toggle("is-active", selected);
        button.setAttribute("aria-expanded", String(selected));
      });

      panels.forEach((panel) => {
        const selected = panel.dataset.panel === name;

        panel.classList.toggle("is-active", selected);
        panel.hidden = !selected;
      });
    }

    buttons.forEach((button) => {
      const name = button.dataset.tab;
      const panel = panelFor(name);

      if (!panel) return;

      const panelId = panel.id || `product-panel-${name}`;
      panel.id = panelId;

      button.setAttribute("aria-controls", panelId);
      button.setAttribute("aria-expanded", "false");
      button.setAttribute("role", "button");

      tabList.appendChild(button);
      tabList.appendChild(panel);

      panel.setAttribute("role", "region");
      panel.setAttribute("aria-labelledby", button.id || "");

      button.addEventListener("click", () => {
        const isOpen = button.getAttribute("aria-expanded") === "true";

        activate(isOpen ? null : name);
      });
    });

    activate(buttons[0].dataset.tab);
  }

  //   Quantity stepper
  function initQuantity() {
    function step($btn, delta) {
      const $input = $btn.siblings('input[type="number"]').first();
      if (!$input.length) return;

      const toInt = (v, fallback) => {
        const n = parseInt(v, 10);
        return Number.isNaN(n) ? fallback : n;
      };

      const value = toInt($input.val(), 1);
      const min = toInt($input.attr("min"), 1);
      const max = toInt($input.attr("max"), Infinity);
      const next = Math.min(max, Math.max(min, value + delta));

      if (next !== value) $input.val(next).trigger("change");
    }

    $(document)
      .on("click", ".quantity-plus", function () {
        step($(this), 1);
      })
      .on("click", ".quantity-minus", function () {
        step($(this), -1);
      });
  }

  //   Share button
  function initShare() {
    $(document).on("click", ".shareBtn", async function () {
      const url = window.location.href;

      if (navigator.share) {
        try {
          await navigator.share({
            title: document.title,
            text: "Check out this page!",
            url: url,
          });
        } catch (err) {
          if (err && err.name !== "AbortError")
            console.error("Share failed:", err);
        }
        return;
      }

      try {
        await navigator.clipboard.writeText(url);
        alert("Link copied to clipboard!");
      } catch (err) {
        alert("Unable to copy link.");
      }
    });
  }

  //   Review form
  function initReviewForm() {
    const $form = $("#reviewForm");
    if (!$form.length) return;

    const $wrapper = $("#reviewFormWrapper");
    const $success = $("#reviewSuccess");
    const $media = $("#reviewMedia");
    const $mediaError = $("#reviewMediaError");
    const $mediaInfo = $("#reviewMediaInfo");
    const $description = $("#reviewDescription");
    const $name = $("#reviewerName");
    const $email = $("#reviewerEmail");
    const $anonymous = $("#anonymousReview");
    const $agreement = $("#reviewAgreement");
    const $submit = $("#reviewSubmit");
    const $submitError = $("#reviewSubmitError");
    const $step1 = $("#reviewStep1");
    const $step2 = $("#reviewStep2");
    const $modal = $("#makeReviewModal");

    const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
    const VIDEO_TYPES = ["video/mp4", "video/webm"];
    const MAX_FILES = 10;
    const MAX_VIDEOS = 1;
    const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
    const MAX_VIDEO_BYTES = 100 * 1024 * 1024;
    const MAX_CHARS = 1000;
    const MIN_CHARS = 10;
    const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    $form.attr("novalidate", true);
    $description.attr("maxlength", MAX_CHARS);

    function showStep(step) {
      $step1.toggleClass("active", step === 1);
      $step2.toggleClass("active", step === 2);
      $("#reviewProgress").css("width", step === 1 ? "50%" : "100%");
      $("#reviewProgressText").text(`Step ${step} of 2`);
      $("#reviewStepTitle").text(
        step === 1 ? "Write your review" : "Your details",
      );
    }

    function clearErrors($scope) {
      $scope.find(".text-danger").text("");
      $scope.find(".is-invalid").removeClass("is-invalid");
    }

    function showError(fieldId, errorId, message) {
      $("#" + errorId).text(message);
      if (fieldId) $("#" + fieldId).addClass("is-invalid");
    }

    function setSubmitting(isSubmitting) {
      $submit
        .prop("disabled", isSubmitting)
        .html(
          isSubmitting
            ? '<i class="fa-solid fa-spinner fa-spin me-2"></i> Submitting'
            : "Submit Review",
        );
    }

    function validateMedia() {
      const files = Array.from($media[0].files);

      $mediaError.text("");
      $mediaInfo.text("");
      $media.removeClass("is-invalid");

      if (!files.length) return true;

      const images = files.filter((f) => IMAGE_TYPES.includes(f.type));
      const videos = files.filter((f) => VIDEO_TYPES.includes(f.type));

      let error = "";
      if (images.length + videos.length !== files.length) {
        error = "Only JPG, PNG, WEBP, MP4 and WEBM files are allowed.";
      } else if (files.length > MAX_FILES) {
        error = `You can upload a maximum of ${MAX_FILES} files, including the video.`;
      } else if (videos.length > MAX_VIDEOS) {
        error = "You can upload only one video.";
      } else if (images.some((f) => f.size > MAX_IMAGE_BYTES)) {
        error = "Each image must be smaller than 10 MB.";
      } else if (videos.length && videos[0].size > MAX_VIDEO_BYTES) {
        error = "Video size must be smaller than 100 MB.";
      }

      if (error) {
        $mediaError.text(error);
        $media.addClass("is-invalid");
        return false;
      }

      const parts = [];
      if (images.length) parts.push(`${images.length} image(s)`);
      if (videos.length) parts.push(`1 video (${videos[0].name})`);
      $mediaInfo.text(`${parts.join(" + ")} selected.`);

      return true;
    }

    function validateStep1() {
      clearErrors($step1);
      let valid = true;

      if (!$form.find('input[name="rating"]:checked').val()) {
        showError(null, "ratingError", "Please select a star rating.");
        valid = false;
      }

      const description = $description.val().trim();
      if (!description) {
        showError(
          "reviewDescription",
          "reviewDescriptionError",
          "Please write your review.",
        );
        valid = false;
      } else if (description.length < MIN_CHARS) {
        showError(
          "reviewDescription",
          "reviewDescriptionError",
          `Review must contain at least ${MIN_CHARS} characters.`,
        );
        valid = false;
      }

      if (!validateMedia()) valid = false;
      return valid;
    }

    function validateStep2() {
      clearErrors($step2);
      let valid = true;

      if (!$anonymous.is(":checked") && !$name.val().trim()) {
        showError(
          "reviewerName",
          "reviewerNameError",
          "Please enter your display name.",
        );
        valid = false;
      }

      const email = $email.val().trim();
      if (!email) {
        showError(
          "reviewerEmail",
          "reviewerEmailError",
          "Please enter your email address.",
        );
        valid = false;
      } else if (!EMAIL_RE.test(email)) {
        showError(
          "reviewerEmail",
          "reviewerEmailError",
          "Please enter a valid email address.",
        );
        valid = false;
      }

      if (!$agreement.is(":checked")) {
        showError(
          null,
          "reviewAgreementError",
          "Please confirm your review before submitting.",
        );
        valid = false;
      }

      return valid;
    }

    $description.on("input", () =>
      $("#reviewCharCount").text($description.val().length),
    );
    $media.on("change", validateMedia);

    [
      [$description, "reviewDescriptionError"],
      [$name, "reviewerNameError"],
      [$email, "reviewerEmailError"],
    ].forEach(([$field, errorId]) => {
      $field.on("input", () => {
        $("#" + errorId).text("");
        $field.removeClass("is-invalid");
      });
    });

    $form
      .find('input[name="rating"]')
      .on("change", () => $("#ratingError").text(""));
    $agreement.on("change", () => $("#reviewAgreementError").text(""));

    $anonymous.on("change", function () {
      const isAnonymous = this.checked;
      $name.prop("disabled", isAnonymous).prop("required", !isAnonymous);

      if (isAnonymous) {
        $name.val("").removeClass("is-invalid");
        $("#reviewerNameError").text("");
      }
    });

    $("#reviewFormNext").on("click", (e) => {
      e.preventDefault();
      if (validateStep1()) showStep(2);
    });

    $("#reviewBack").on("click", (e) => {
      e.preventDefault();
      showStep(1);
    });

    let submitting = false;

    $form.on("submit", function (e) {
      e.preventDefault();
      if (submitting) return;

      $submitError.text("");

      if (!validateStep2()) return;
      if (!validateMedia()) {
        showStep(1);
        return;
      }

      const formData = new FormData(this);
      formData.set("isAnonymous", $anonymous.is(":checked"));

      submitting = true;
      setSubmitting(true);

      const minDelay = new Promise((resolve) => setTimeout(resolve, 1000));

      // const apiRequest = Promise.resolve(
      //   $.ajax({
      //     url: "/api/reviews",
      //     method: "POST",
      //     data: formData,
      //     processData: false,
      //     contentType: false,
      //   }),
      // );

      const apiRequest = Promise.resolve();

      Promise.all([apiRequest, minDelay])
        .then(() => {
          $wrapper.addClass("d-none");
          $success.removeClass("d-none");
        })
        .catch((xhr) => {
          $submitError.text(
            (xhr && xhr.responseJSON && xhr.responseJSON.message) ||
              "Something went wrong. Please try again.",
          );
          setSubmitting(false);
        })
        .finally(() => {
          submitting = false;
        });
    });

    $modal.on("hidden.bs.modal", () => {
      $form[0].reset();

      $wrapper.removeClass("d-none").show();
      $success.addClass("d-none").hide();

      clearErrors($form);
      $("#reviewCharCount").text("0");
      $mediaInfo.text("");
      $mediaError.text("");
      $submitError.text("");
      $name.prop("disabled", false).prop("required", true);

      setSubmitting(false);
      showStep(1);
    });
  }

  //   review gallery
  function reviewGallery() {
    const CONFIG = {
      dataUrl: "assets/js/customer-media.json",
      desktopLimit: 6,
      tabletLimit: 4,
      mobileLimit: 3,
      tabletBreakpoint: 991.98,
      mobileBreakpoint: 575.98,
    };

    const $gallery = $("#reviewImageBox");
    const $galleryCount = $("#galleryCount");
    const $viewAll = $("#viewAllPhotos");
    const $reviewCount = $("#reviewCount");
    const $reviewPoint = $(".review-point");
    const $reviewRating = $(".review-rating");
    const $sort = $("#productShort");

    const $modal = $("#reviewModal");
    const $preview = $("#mediaPreview");
    const $prev = $("#prevMedia");
    const $next = $("#nextMedia");

    const modalElement = $modal[0];

    if (
      !$gallery.length ||
      !modalElement ||
      typeof bootstrap === "undefined" ||
      !bootstrap.Modal
    ) {
      // console.error(
      //   "Review gallery: Required elements or Bootstrap are missing.",
      // );
      return;
    }

    const reviewModal = bootstrap.Modal.getOrCreateInstance(modalElement, {
      backdrop: true,
      keyboard: true,
      focus: true,
    });

    let customerReviews = [];
    let customerMedia = [];
    let currentIndex = 0;

    function getVisibleLimit() {
      if (
        window.matchMedia(`(max-width: ${CONFIG.mobileBreakpoint}px)`).matches
      ) {
        return CONFIG.mobileLimit;
      }

      if (
        window.matchMedia(`(max-width: ${CONFIG.tabletBreakpoint}px)`).matches
      ) {
        return CONFIG.tabletLimit;
      }

      return CONFIG.desktopLimit;
    }

    function isValidReview(review) {
      return (
        review &&
        review.customer &&
        typeof review.customer.name === "string" &&
        Array.isArray(review.media)
      );
    }

    function isValidMedia(item) {
      return (
        item &&
        ["image", "video"].includes(item.type) &&
        typeof item.src === "string" &&
        item.src.trim() !== "" &&
        (item.type !== "video" ||
          !item.poster ||
          typeof item.poster === "string")
      );
    }

    function formatDate(date) {
      if (!date) return "";

      const parsedDate = new Date(date + "T00:00:00");

      if (Number.isNaN(parsedDate.getTime())) return date;

      return parsedDate.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
      });
    }

    function renderStars(rating) {
      const fullStars = Math.floor(rating);
      const hasHalfStar = rating % 1 >= 0.25 && rating % 1 < 0.75;
      const roundedFullStars = rating % 1 >= 0.75 ? fullStars + 1 : fullStars;

      let stars = "";

      for (let i = 0; i < roundedFullStars; i++) {
        stars += '<i class="fas fa-star" aria-hidden="true"></i>';
      }

      if (hasHalfStar) {
        stars += '<i class="fas fa-star-half-alt" aria-hidden="true"></i>';
      }

      const emptyStars = 5 - roundedFullStars - (hasHalfStar ? 1 : 0);

      for (let i = 0; i < emptyStars; i++) {
        stars += '<i class="far fa-star" aria-hidden="true"></i>';
      }

      return stars;
    }

    function renderReviewSummary() {
      const totalReviews = customerReviews.length;

      const totalRating = customerReviews.reduce(
        (sum, review) => sum + (Number(review.rating) || 0),
        0,
      );

      const averageRating = totalReviews ? totalRating / totalReviews : 0;

      $reviewCount.text(
        `${totalReviews} ${totalReviews === 1 ? "Review" : "Reviews"}`,
      );

      $reviewPoint.text(averageRating.toFixed(1));

      $reviewRating
        .html(renderStars(averageRating))
        .attr("aria-label", `${averageRating.toFixed(1)} out of 5 stars`);
    }

    function flattenReviewMedia(reviews) {
      return reviews.flatMap((review) =>
        review.media.filter(isValidMedia).map((media) => ({
          ...media,
          customer: review.customer,
          rating: review.rating,
          description: review.description,
          date: review.date,
          reviewId: review.id,
        })),
      );
    }

    function sortReviews(sortValue) {
      const sortedReviews = [...customerReviews];

      switch (sortValue) {
        case "recent":
          sortedReviews.sort((a, b) => new Date(b.date) - new Date(a.date));
          break;

        case "h-l":
          sortedReviews.sort((a, b) => Number(b.rating) - Number(a.rating));
          break;

        case "l-h":
          sortedReviews.sort((a, b) => Number(a.rating) - Number(b.rating));
          break;

        default:
          sortedReviews.sort((a, b) => Number(a.id) - Number(b.id));
      }

      customerMedia = flattenReviewMedia(sortedReviews);

      renderGallery();
    }

    function loadCustomerMedia() {
      $.getJSON(CONFIG.dataUrl)
        .done(function (data) {
          if (!data || !Array.isArray(data.reviews)) {
            console.error("Review gallery: Invalid JSON data format.");
            showGalleryError();
            return;
          }

          customerReviews = data.reviews.filter(isValidReview);

          renderReviewSummary();

          sortReviews($sort.val());
        })
        .fail(function (xhr, status, error) {
          console.error("Review gallery: Unable to load media.", error);
          showGalleryError();
        });
    }

    function showGalleryError() {
      $gallery.empty().append(
        $("<p>", {
          class: "review-gallery__error",
          text: "Customer photos are currently unavailable.",
        }),
      );

      $gallery.closest(".review-gallery").show();
      $galleryCount.text("0");
      $reviewCount.text("0 Reviews");
      $reviewPoint.text("0.0");
      $reviewRating.html(renderStars(0));
    }

    function createThumbnail(item, index) {
      const thumbnailSrc = item.type === "video" ? item.poster : item.src;

      const $button = $("<button>", {
        type: "button",
        class: "review-thumb",
        "aria-label": `View ${item.type} by ${item.customer.name}`,
      });

      if (thumbnailSrc) {
        $button.append(
          $("<img>", {
            src: thumbnailSrc,
            alt: `Customer ${item.type} ${index + 1}`,
            loading: "lazy",
            decoding: "async",
          }),
        );
      } else {
        $button.addClass("review-thumb--placeholder");
      }

      if (item.type === "video") {
        $button.append(
          $("<span>", {
            class: "review-thumb__video-icon",
            text: "▶",
            "aria-hidden": "true",
          }),
        );
      }

      $button.on("click.reviewGallery", function () {
        openModal(index);
      });

      return $button;
    }

    function renderGallery() {
      const total = customerMedia.length;
      const limit = getVisibleLimit();

      $gallery.empty();
      $galleryCount.text(total);

      if (!total) {
        $gallery.closest(".review-gallery").hide();
        return;
      }

      $gallery.closest(".review-gallery").show();

      const hasMore = total > limit;
      const visibleCount = Math.min(total, limit);

      for (let i = 0; i < visibleCount; i++) {
        const item = customerMedia[i];
        const $thumbnail = createThumbnail(item, i);

        if (hasMore && i === limit - 1) {
          const remaining = total - limit;

          $thumbnail
            .addClass("review-thumb--more")
            .attr(
              "aria-label",
              `View gallery. ${remaining} more customer photos and videos.`,
            );

          const $overlay = $("<span>", {
            class: "review-thumb__more-content",
            "aria-hidden": "true",
          });

          $("<strong>").text(`+${remaining}`).appendTo($overlay);

          $("<span>").text("View all").appendTo($overlay);

          $thumbnail.append($overlay);
        }

        $gallery.append($thumbnail);
      }
    }

    function stopPreviewVideo() {
      $preview.find("video").each(function () {
        this.pause();
        this.removeAttribute("src");
        this.load();
      });
    }

    function renderModalMedia(index) {
      if (!customerMedia.length) return;

      index = Math.max(0, Math.min(index, customerMedia.length - 1));

      const item = customerMedia[index];

      if (!item) return;

      stopPreviewVideo();
      $preview.empty();

      currentIndex = index;

      if (item.type === "video") {
        const $video = $("<video>", {
          controls: true,
          playsinline: true,
          preload: "metadata",
        }).attr("src", item.src);

        if (item.poster) {
          $video.attr("poster", item.poster);
        }

        $preview.append($video);
      } else {
        $preview.append(
          $("<img>", {
            src: item.src,
            alt: item.title || "Customer review photo",
            loading: "eager",
          }),
        );
      }

      renderReviewInformation(item);
      updateNavigation();
    }

    function renderReviewInformation(item) {
      const rating = Math.max(
        0,
        Math.min(5, Math.round(Number(item.rating) || 0)),
      );

      const customerName = item.customer.name;

      const avatar =
        item.customer.avatar ||
        customerName
          .trim()
          .split(/\s+/)
          .map((name) => name.charAt(0))
          .slice(0, 2)
          .join("")
          .toUpperCase();

      $("#reviewRatingValue").text(rating);

      $("#reviewRating")
        .empty()
        .text("★".repeat(rating) + "☆".repeat(5 - rating))
        .attr("aria-label", `${rating} out of 5 stars`);

      $("#reviewCustomer").text(customerName);
      $("#reviewAvatar").text(avatar);

      $("#galleryReviewDescription").text(item.description || "");

      $("#reviewDate").text(formatDate(item.date));

      const mediaType = item.type === "video" ? "Video" : "Photo";

      $("#reviewMediaPosition").text(
        `${mediaType} ${currentIndex + 1} of ${customerMedia.length}`,
      );

      $("#mediaCounter").text(`${currentIndex + 1} / ${customerMedia.length}`);
    }

    function updateNavigation() {
      $prev.prop("disabled", currentIndex === 0);

      $next.prop("disabled", currentIndex === customerMedia.length - 1);
    }

    function navigateMedia(direction) {
      const nextIndex = currentIndex + direction;

      if (nextIndex < 0 || nextIndex >= customerMedia.length) {
        return;
      }

      renderModalMedia(nextIndex);
    }

    function openModal(index = 0) {
      if (!customerMedia.length) return;

      renderModalMedia(index);
      reviewModal.show();
    }

    function closeModal() {
      reviewModal.hide();
    }

    $viewAll.off("click.reviewGallery").on("click.reviewGallery", function () {
      openModal(0);
    });

    $prev.off("click.reviewGallery").on("click.reviewGallery", function () {
      navigateMedia(-1);
    });

    $next.off("click.reviewGallery").on("click.reviewGallery", function () {
      navigateMedia(1);
    });

    $sort.off("change.reviewGallery").on("change.reviewGallery", function () {
      sortReviews($(this).val());
    });

    $(document)
      .off("keydown.reviewGallery")
      .on("keydown.reviewGallery", function (event) {
        if (!modalElement.classList.contains("show")) return;

        const target = event.target;

        if (
          target.matches("input, textarea, select") ||
          target.isContentEditable
        ) {
          return;
        }

        if (event.key === "ArrowLeft") {
          event.preventDefault();
          navigateMedia(-1);
        }

        if (event.key === "ArrowRight") {
          event.preventDefault();
          navigateMedia(1);
        }
      });

    $modal
      .off("hidden.bs.modal.reviewGallery")
      .on("hidden.bs.modal.reviewGallery", function () {
        stopPreviewVideo();
        $preview.empty();
      });

    const responsiveQueries = [
      window.matchMedia(`(max-width: ${CONFIG.tabletBreakpoint}px)`),
      window.matchMedia(`(max-width: ${CONFIG.mobileBreakpoint}px)`),
    ];

    responsiveQueries.forEach((query) => {
      if (query.addEventListener) {
        query.addEventListener("change", renderGallery);
      } else {
        query.addListener(renderGallery);
      }
    });

    loadCustomerMedia();
  }

  //   customer review list
  function customerReviewList() {
    const CONFIG = {
      dataUrl: "assets/js/customer-media.json",
      reviewsPerPage: 5,

      mediaLimits: {
        desktop: 10,
      },

      sliderBreakpoint: 1200,
    };

    const $container = $("#customerReviews");
    const $pagination = $("#reviewPagination");
    const $pageNumbers = $("#reviewPageNumbers");
    const $prev = $("#reviewPrev");
    const $next = $("#reviewNext");
    const $sort = $("#productShort");
    const $galleryModal = $("#customerGalleryModal");
    const $galleryPreview = $("#customerGalleryPreview");
    const $galleryCounter = $("#customerGalleryCounter");
    const $galleryPrev = $("#customerGalleryPrev");
    const $galleryNext = $("#customerGalleryNext");

    let galleryMedia = [];
    let galleryIndex = 0;
    let galleryReview = null;

    let galleryModalInstance = null;

    if ($galleryModal.length && window.bootstrap?.Modal) {
      galleryModalInstance = bootstrap.Modal.getOrCreateInstance(
        $galleryModal[0],
      );
    }
    if (!$container.length) {
      // console.error("Customer reviews: Container not found.");
      return;
    }

    let reviews = [];
    let filteredReviews = [];
    let currentPage = 1;
    let resizeTimer;

    function isSliderLayout() {
      return window.innerWidth <= CONFIG.sliderBreakpoint;
    }

    function formatDate(date) {
      if (!date) return "";

      const parsed = new Date(date + "T00:00:00");

      if (Number.isNaN(parsed.getTime())) return date;

      return parsed.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
      });
    }

    function getStars(rating) {
      const value = Math.max(0, Math.min(5, Number(rating) || 0));

      const full = Math.floor(value);
      const half = value - full >= 0.5 ? 1 : 0;
      const empty = 5 - full - half;

      return (
        '<i class="fas fa-star" aria-hidden="true"></i>'.repeat(full) +
        (half
          ? '<i class="fas fa-star-half-alt" aria-hidden="true"></i>'
          : "") +
        '<i class="far fa-star" aria-hidden="true"></i>'.repeat(empty)
      );
    }

    function isValidReview(review) {
      return (
        review &&
        review.customer &&
        typeof review.customer.name === "string" &&
        Array.isArray(review.media)
      );
    }

    function isValidMedia(media) {
      return (
        media &&
        ["image", "video"].includes(media.type) &&
        typeof media.src === "string" &&
        media.src.trim() !== ""
      );
    }

    function createMediaItem(media, index, reviewMedia, review) {
      const thumbnail = media.type === "video" ? media.poster || "" : media.src;

      const $item = $("<div>", {
        class: "review-modal__media-item",
        role: "button",
        tabindex: 0,
        "aria-label": `View customer ${media.type} ${index + 1}`,
      });

      if (thumbnail) {
        $item.append(
          $("<img>", {
            src: thumbnail,
            alt: `Customer uploaded ${media.type} ${index + 1}`,
            loading: "lazy",
            decoding: "async",
            class: "review-modal__media-thumb w-100 h-100 object-fit-cover",
          }),
        );
      } else {
        $item.append(
          $("<div>", {
            class: "review-media__video-placeholder",
            html: '<i class="fas fa-video" aria-hidden="true"></i>',
          }),
        );
      }

      $item.on("click.customerGallery", function () {
        openCustomerGallery(review, reviewMedia, index);
      });

      $item.on("keydown.customerGallery", function (event) {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openCustomerGallery(review, reviewMedia, index);
        }
      });

      return $item;
    }

    function destroySliders() {
      $container.find(".review-media-slider").each(function () {
        const $slider = $(this);

        if ($slider.hasClass("slick-initialized")) {
          $slider.slick("unslick");
        }
      });
    }

    function renderReviewMedia($card, media, review) {
      const validMedia = media.filter(isValidMedia);

      if (!validMedia.length) return;

      if (isSliderLayout()) {
        const $slider = $("<div>", {
          class: "review-media-slider",
        });

        validMedia.forEach((item, index) => {
          $slider.append(createMediaItem(item, index, validMedia, review));
        });

        $card.append($slider);

        return;
      }

      const visibleMedia = validMedia.slice(0, CONFIG.mediaLimits.desktop);

      const $mediaBox = $("<div>", {
        class: "review-modal__media-box d-flex flex-wrap",
      });

      visibleMedia.forEach((item, index) => {
        $mediaBox.append(createMediaItem(item, index, validMedia, review));
      });

      $card.append($mediaBox);
    }

    function openCustomerGallery(review, media, selectedIndex = 0) {
      if (!galleryModalInstance) {
        console.error("Customer gallery: Bootstrap modal is not available.");
        return;
      }

      galleryReview = review;
      galleryMedia = media.filter(isValidMedia);

      if (!galleryMedia.length) return;

      galleryIndex = Math.max(
        0,
        Math.min(selectedIndex, galleryMedia.length - 1),
      );

      const customer = review.customer;
      const name = customer.name;

      const avatar =
        customer.avatar ||
        name
          .trim()
          .split(/\s+/)
          .map((part) => part.charAt(0))
          .slice(0, 2)
          .join("")
          .toUpperCase();

      const rating = Math.max(0, Math.min(5, Number(review.rating) || 0));

      $("#customerGalleryAvatar").text(avatar);

      $("#customerGalleryCustomer").text(name);

      $("#customerGalleryDate").text(formatDate(review.date));

      $("#customerGalleryRatingValue").text(rating.toFixed(1));

      $("#customerGalleryRatingStars")
        .html(getStars(rating))
        .attr("aria-label", `${rating.toFixed(1)} out of 5 stars`);

      $("#customerGalleryDescription").text(review.description || "");

      renderGalleryMedia();

      galleryModalInstance.show();
    }

    function renderGalleryMedia() {
      if (!galleryMedia.length) return;

      const media = galleryMedia[galleryIndex];

      $galleryPreview.find("video").each(function () {
        this.pause();
        this.removeAttribute("src");
        this.load();
      });

      $galleryPreview.empty();

      if (media.type === "image") {
        const $image = $("<img>", {
          src: media.src,
          alt: `Customer review image ${galleryIndex + 1}`,
          class: "customer-gallery-modal__image",
        });

        $galleryPreview.append($image);
      } else if (media.type === "video") {
        const $video = $("<video>", {
          class: "customer-gallery-modal__video",
          controls: true,
          playsinline: true,
          preload: "metadata",
        });

        if (media.poster) {
          $video.attr("poster", media.poster);
        }

        const $source = $("<source>", {
          src: media.src,
          type: media.mimeType || "video/mp4",
        });

        $video.append($source);

        $galleryPreview.append($video);
      }

      const total = galleryMedia.length;
      const position = galleryIndex + 1;

      $galleryCounter.text(`${position} / ${total}`);

      $("#customerGalleryMediaPosition").text(
        `${media.type === "video" ? "Video" : "Photo"} ${position} of ${total}`,
      );

      $galleryPrev.prop("disabled", galleryIndex === 0);

      $galleryNext.prop("disabled", galleryIndex === total - 1);
    }

    function showPreviousGalleryMedia() {
      if (galleryIndex > 0) {
        galleryIndex--;
        renderGalleryMedia();
      }
    }

    function showNextGalleryMedia() {
      if (galleryIndex < galleryMedia.length - 1) {
        galleryIndex++;
        renderGalleryMedia();
      }
    }

    $galleryPrev
      .off("click.customerGallery")
      .on("click.customerGallery", showPreviousGalleryMedia);

    $galleryNext
      .off("click.customerGallery")
      .on("click.customerGallery", showNextGalleryMedia);

    $galleryModal
      .off("hidden.bs.modal.customerGallery")
      .on("hidden.bs.modal.customerGallery", function () {
        $galleryPreview.find("video").each(function () {
          this.pause();
          this.removeAttribute("src");
          this.load();
        });

        $galleryPreview.empty();

        galleryMedia = [];
        galleryIndex = 0;
        galleryReview = null;
      });

    function createReviewCard(review) {
      const customer = review.customer;
      const name = customer.name;

      const avatar =
        customer.avatar ||
        name
          .trim()
          .split(/\s+/)
          .map((part) => part.charAt(0))
          .slice(0, 2)
          .join("")
          .toUpperCase();

      const rating = Math.max(0, Math.min(5, Number(review.rating) || 0));

      const $card = $("<article>", {
        class: "customer-review",
      });

      const $customer = $("<div>", {
        class: "review-modal__customer",
      });

      const $avatar = $("<div>", {
        class: "review-modal__avatar",
        text: avatar,
      });

      const $customerInfo = $("<div>", {
        class: "review-modal__customer-info",
      });

      $("<h4>").text(name).appendTo($customerInfo);

      $("<span>", {
        class: "review-modal__date",
        text: formatDate(review.date),
      }).appendTo($customerInfo);

      $customer.append($avatar, $customerInfo);

      const $rating = $("<div>", {
        class:
          "customer-review__rating d-flex align-items-center gap-2 fw-bold",
        "aria-label": `${rating} out of 5 stars`,
      });

      $("<span>", {
        class: "rating-value",
        text: rating.toFixed(1),
        "aria-hidden": "true",
      }).appendTo($rating);

      $("<div>", {
        class: "stars d-flex align-items-center",
        html: getStars(rating),
        "aria-label": `${rating} out of 5 stars`,
      }).appendTo($rating);

      const $description = $("<div>", {
        class: "customer-review__description",
      });

      $("<p>")
        .text(review.description || "")
        .appendTo($description);

      $card.append($customer, $rating, $description);

      renderReviewMedia($card, review.media, review);

      return $card;
    }

    function initializeSliders() {
      if (!isSliderLayout()) return;

      if (typeof $.fn.slick !== "function") {
        console.error("Customer reviews: Slick Slider is not loaded.");
        return;
      }

      $container.find(".review-media-slider").each(function () {
        const $slider = $(this);

        if ($slider.hasClass("slick-initialized")) return;

        $slider.slick({
          slidesToShow: 9,
          slidesToScroll: 1,
          infinite: false,

          arrows: true,
          dots: false,

          autoplay: false,
          adaptiveHeight: false,

          swipeToSlide: true,
          draggable: true,
          touchMove: true,
          accessibility: true,

          speed: 300,

          responsive: [
            {
              breakpoint: 1200,
              settings: {
                slidesToShow: 9,
              },
            },
            {
              breakpoint: 992,
              settings: {
                slidesToShow: 6,
              },
            },
            {
              breakpoint: 576,
              settings: {
                slidesToShow: 3,
              },
            },
          ],
        });
      });
    }

    function renderPagination() {
      const totalPages = Math.ceil(
        filteredReviews.length / CONFIG.reviewsPerPage,
      );

      $pageNumbers.empty();

      if (totalPages <= 1) {
        $pagination.hide();
        return;
      }

      $pagination.show();

      const pages = new Set();

      pages.add(1);
      pages.add(totalPages);
      pages.add(currentPage);

      if (currentPage > 1) pages.add(currentPage - 1);
      if (currentPage < totalPages) pages.add(currentPage + 1);

      const sortedPages = [...pages].sort((a, b) => a - b);

      let previousPage = 0;

      sortedPages.forEach((page) => {
        if (previousPage && page - previousPage > 1) {
          $pageNumbers.append(
            $("<span>", {
              class: "pagination-ellipsis",
              text: "...",
              "aria-hidden": "true",
            }),
          );
        }

        const $button = $("<button>", {
          type: "button",
          class: "pages",
          text: page,
          "aria-label": `Page ${page}`,
        });

        if (page === currentPage) {
          $button.attr("aria-current", "page").prop("disabled", true);
        }

        $button.on("click.customerReviews", function () {
          currentPage = page;
          renderReviews();
        });

        $pageNumbers.append($button);

        previousPage = page;
      });

      $prev.prop("disabled", currentPage === 1);
      $next.prop("disabled", currentPage === totalPages);
    }

    function renderReviews() {
      destroySliders();

      $container.empty();

      const start = (currentPage - 1) * CONFIG.reviewsPerPage;

      const pageReviews = filteredReviews.slice(
        start,
        start + CONFIG.reviewsPerPage,
      );

      if (!pageReviews.length) {
        $container.append(
          $("<p>", {
            class: "review-gallery__error",
            text: "No customer reviews found.",
          }),
        );

        $pagination.hide();
        return;
      }

      pageReviews.forEach((review) => {
        $container.append(createReviewCard(review));
      });

      initializeSliders();

      renderPagination();
    }

    function sortReviews(sortValue) {
      filteredReviews = [...reviews];

      switch (sortValue) {
        case "recent":
          filteredReviews.sort(
            (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
          );
          break;

        case "h-l":
          filteredReviews.sort((a, b) => Number(b.rating) - Number(a.rating));
          break;

        case "l-h":
          filteredReviews.sort((a, b) => Number(a.rating) - Number(b.rating));
          break;

        default:
          filteredReviews.sort((a, b) => Number(a.id) - Number(b.id));
      }

      currentPage = 1;
      renderReviews();
    }

    $prev.off("click.customerReviews").on("click.customerReviews", function () {
      if (currentPage > 1) {
        currentPage--;
        renderReviews();
      }
    });

    $next.off("click.customerReviews").on("click.customerReviews", function () {
      const totalPages = Math.ceil(
        filteredReviews.length / CONFIG.reviewsPerPage,
      );

      if (currentPage < totalPages) {
        currentPage++;
        renderReviews();
      }
    });

    $sort
      .off("change.customerReviews")
      .on("change.customerReviews", function () {
        sortReviews($(this).val());
      });

    // Load JSON
    $.getJSON(CONFIG.dataUrl)
      .done(function (data) {
        if (!data || !Array.isArray(data.reviews)) {
          console.error("Customer reviews: Invalid JSON structure.");
          return;
        }

        reviews = data.reviews.filter(isValidReview);

        sortReviews($sort.val());
      })
      .fail(function (xhr, status, error) {
        console.error("Customer reviews: Failed to load JSON.", error);

        $container.html(
          $("<p>", {
            class: "review-gallery__error",
            text: "Unable to load customer reviews. Please try again later.",
          }),
        );

        $pagination.hide();
      });

    $(window)
      .off("resize.customerReviews")
      .on("resize.customerReviews", function () {
        clearTimeout(resizeTimer);

        resizeTimer = setTimeout(function () {
          if (!reviews.length) return;

          renderReviews();
        }, 200);
      });
  }

  // contact form validation
  function initContact() {
    const $form = $("#formContact");

    if (!$form.length) return;

    const $button = $("#contactSubmit");
    const $message = $("#contactMessage");
    const $charCount = $("#contactCharCount");

    let messageTimer;
    let submitTimer;

    function validateField($input) {
      const value = $input.val().trim();
      const name = $input.attr("name");
      const type = $input.attr("type");

      let error = "";

      if ($input.prop("required") && !value) {
        error = "This field is required.";
      }

      if (!error && name === "name" && value.length < 2 && value) {
        error = "Please enter at least 2 characters.";
      }

      if (!error && type === "email" && value) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(value)) {
          error = "Please enter a valid email address.";
        }
      }

      if (!error && name === "phone" && value) {
        const phone = value.replace(/[\s()-]/g, "");

        if (!/^\+?\d{8,15}$/.test(phone)) {
          error = "Please enter a valid phone number.";
        }
      }

      if (!error && name === "message" && value) {
        if (value.length < 10) {
          error = "Message must contain at least 10 characters.";
        } else if (value.length > 1000) {
          error = "Message cannot exceed 1000 characters.";
        }
      }

      const $field = $input.closest(".auth-field");
      const $error = $("#" + $input.attr("id") + "Error");

      if (error) {
        $field.removeClass("is-valid").addClass("is-invalid");
        $error.text(error);
        $input.attr("aria-invalid", "true");

        return false;
      }

      $field.removeClass("is-invalid");
      $error.text("");

      $field.toggleClass("is-valid", !!value);

      $input.attr("aria-invalid", "false");

      return true;
    }
    $form.on("input blur", "input, textarea", function () {
      const $input = $(this);
      const $field = $input.closest(".auth-field");

      if ($field.hasClass("is-invalid") || $field.hasClass("is-valid")) {
        validateField($input);
      }
    });

    $("#contactComment").on("input", function () {
      $charCount.text(this.value.length);
    });

    $form.on("submit", function (e) {
      e.preventDefault();

      if ($button.prop("disabled")) return;

      clearTimeout(messageTimer);
      clearTimeout(submitTimer);

      $message
        .stop(true, true)
        .hide()
        .empty()
        .removeClass("is-success is-error")
        .prop("hidden", true);

      let isValid = true;

      $form.find("input[required], textarea[required]").each(function () {
        if (!validateField($(this))) {
          isValid = false;
        }
      });

      if (!isValid) {
        $form
          .find(".is-invalid")
          .first()
          .find("input, textarea")
          .first()
          .trigger("focus");

        return;
      }

      const originalText = $button.html();

      $button.prop("disabled", true);

      $button.html(`
            <i class="fa-solid fa-spinner fa-spin"
                aria-hidden="true"></i>
            Sending...
        `);

      submitTimer = setTimeout(function () {
        $button.prop("disabled", false);
        $button.html(originalText);

        $form[0].reset();

        $form.find(".auth-field").removeClass("is-valid is-invalid");

        $form.find("input, textarea").removeAttr("aria-invalid");

        $form.find(".field-error").text("");

        $charCount.text("0");

        $message
          .html(
            `
                    <i class="fa-solid fa-circle-check"
                        aria-hidden="true"></i>
                    Thank you! Our team will contact you soon.
                `,
          )
          .removeClass("is-error")
          .addClass("is-success")
          .prop("hidden", false)
          .stop(true, true)
          .hide()
          .fadeIn(300);

        messageTimer = setTimeout(function () {
          $message.fadeOut(300, function () {
            $(this)
              .empty()
              .removeClass("is-success is-error")
              .prop("hidden", true);
          });
        }, 5000);
      }, 1000);
    });

    $form.on("reset", function () {
      clearTimeout(messageTimer);

      setTimeout(function () {
        $form.find(".auth-field").removeClass("is-valid is-invalid");

        $form.find(".field-error").text("");

        $form.find("input, textarea").removeAttr("aria-invalid");

        $charCount.text("0");
      }, 0);
    });
  }

  // cart counter
  function cartCounter() {
    $(".cart-item-right").each(function () {
      const $counter = $(this);
      const $wrapper = $counter.closest(".d-flex");
      const $price = $wrapper.find(".cartItemPrice");
      const $quantity = $counter.find('input[type="number"]');

      const originalPrice =
        parseFloat(
          $price.attr("data-price") || $price.text().replace(/[^\d.]/g, ""),
        ) || 0;

      $price.attr("data-price", originalPrice);

      function updatePrice() {
        let qty = parseInt($quantity.val(), 10) || 1;
        qty = Math.max(1, qty);

        $quantity.val(qty);

        const totalPrice = originalPrice * qty;

        $price.text("₹" + totalPrice.toLocaleString("en-IN"));
      }

      $quantity.on("input change", updatePrice);

      updatePrice();
    });
  }

  // move to wishlist button
  function moveToWishlist() {
    const $checkboxes = $('input[name="moveToWishList"]');
    const $wishlistBtn = $(".wshlstBttn-1");

    function toggleWishlistButton() {
      const isChecked = $checkboxes.is(":checked");

      $wishlistBtn.css("display", isChecked ? "flex" : "none");
    }

    $checkboxes.on("change", toggleWishlistButton);

    toggleWishlistButton();
  }

  // wishlist toggle
  function productWishlist() {
    $(document).on("click", ".product-wishlist", function () {
      const $icon = $(this).find("i");

      $icon.toggleClass("far fas");

      const isAdded = $icon.hasClass("fas");

      $(this).attr(
        "aria-label",
        isAdded ? "Remove from wishlist" : "Add to wishlist",
      );
    });
  }

  // profile details changes
  function profileEdit() {
    const $details = $(".profile-details");
    const $formBox = $(".profile-edit-form");
    const $form = $("#profileForm");

    if (!$form.length) return;

    const $image = $(".profileImage");
    const $upload = $("#profileUpload");

    const $firstName = $("#profileFirstName");
    const $lastName = $("#profileLastName");
    const $email = $("#profileEmail");
    const $phone = $("#profilePhone");
    const $gender = $("#profileGender");

    const $submit = $("#profileSubmit");
    const $fields = $form.find(".auth-field");

    const defaultImage = "assets/images/Icons/profile.jpg";
    const femaleImage = "assets/images/Icons/female.jpg";
    const maleImage = "assets/images/Icons/male.jpg";

    let currentImage = $image.attr("src");
    let uploadedImage = false;
    let previewURL = null;

    $("#editProfile").on("click", function () {
      const fullName = $(".profile-name").text().trim().split(/\s+/);

      $firstName.val(fullName.shift() || "");
      $lastName.val(fullName.join(" "));

      $email.val($(".profile-email span").text().trim());
      $phone.val($(".profile-phone span").text().trim());

      const currentGender = $(".profile-gender span")
        .text()
        .trim()
        .toLowerCase();

      $gender.val(currentGender || "");

      $details.addClass("d-none");
      $formBox.removeClass("d-none");
    });

    $upload.on("change", function () {
      const file = this.files[0];

      if (!file) return;

      if (!file.type.startsWith("image/")) {
        alert("Please select a valid image.");
        this.value = "";
        return;
      }

      if (previewURL) {
        URL.revokeObjectURL(previewURL);
      }

      previewURL = URL.createObjectURL(file);

      $image.attr("src", previewURL);

      uploadedImage = true;
    });

    $gender.on("change", function () {
      const gender = $(this).val();

      if (!uploadedImage && currentImage === defaultImage) {
        if (gender === "female") {
          $image.attr("src", femaleImage);
        } else if (gender === "male") {
          $image.attr("src", maleImage);
        } else {
          $image.attr("src", defaultImage);
        }
      }
    });

    function validateProfileField($field) {
      const $input = $field.find("input, select").first();

      if (!$input.length) return true;

      const value = String($input.val() || "").trim();
      const name = $input.attr("name");

      let error = "";

      if ($input.prop("required") && !value) {
        error = "This field is required.";
      }

      if (!error && ["firstName", "lastName"].includes(name) && value) {
        if (value.length < 2) {
          error = "Please enter at least 2 characters.";
        }
      }

      if (!error && name === "email" && value) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(value)) {
          error = "Please enter a valid email address.";
        }
      }

      if (!error && name === "phone" && value) {
        if (!/^[0-9]{10,15}$/.test(value)) {
          error = "Please enter a valid phone number.";
        }
      }

      const $error = $field.find(".field-error");

      if (error) {
        $field.removeClass("is-valid").addClass("is-invalid");

        $error.text(error);

        $input.attr("aria-invalid", "true");

        return false;
      }

      $field.removeClass("is-invalid");

      $error.text("");

      if (value) {
        $field.addClass("is-valid");
      } else {
        $field.removeClass("is-valid");
      }

      $input.attr("aria-invalid", "false");

      return true;
    }

    $form.on("input change blur", "input, select", function () {
      const $field = $(this).closest(".auth-field");

      if ($field.hasClass("is-invalid") || $field.hasClass("is-valid")) {
        validateProfileField($field);
      }
    });

    $form.on("submit", function (e) {
      e.preventDefault();

      if ($submit.prop("disabled")) return;

      let isValid = true;

      $fields.each(function () {
        if (!validateProfileField($(this))) {
          isValid = false;
        }
      });

      if (!isValid) {
        $form
          .find(".is-invalid")
          .first()
          .find("input, select")
          .first()
          .trigger("focus");

        return;
      }

      const firstName = $firstName.val().trim();
      const lastName = $lastName.val().trim();
      const email = $email.val().trim();
      const phone = $phone.val().trim();
      const gender = $gender.val();

      const originalText = $submit.html();

      $submit.prop("disabled", true);

      $submit.html(`
            <i class="fa-solid fa-spinner fa-spin me-1"></i>
            Updating...
        `);

      setTimeout(function () {
        $(".profile-name").text(`${firstName} ${lastName}`.trim());

        $(".profile-email span").text(email);

        $(".profile-phone span").text(phone);

        if (gender) {
          $(".profile-gender span").text(
            gender.charAt(0).toUpperCase() + gender.slice(1),
          );

          $(".profile-gender").removeClass("d-none");
        } else {
          $(".profile-gender").addClass("d-none");
        }

        currentImage = $image.attr("src");

        $submit.prop("disabled", false);

        $submit.html(originalText);

        $fields.removeClass("is-valid is-invalid");

        $fields.find(".field-error").text("");

        $fields.find("input, select").removeAttr("aria-invalid");

        $formBox.addClass("d-none");

        $details.removeClass("d-none");
      }, 1000);
    });
  }

  // profile page address buttons
  function toggleAddress() {
    $(".address-box").on("click", function (e) {
      if ($(e.target).closest(".address-btn").length) return;

      const $current = $(this);

      $(".address-box").not($current).addClass("closed");

      $current.toggleClass("closed");
    });
  }

  // delete address at profile page
  function deleteAddress() {
    const $modal = $("#addressDeleteModal");
    const $confirm = $("#addressDeleteConfirm");
    const $success = $("#addressDeleteSuccess");
    const $deleteBtn = $("#confirmAddressDelete");

    let deleteTimer;

    $(document).on(
      "click",
      ".address-box .address-btn button.doozoBtn1",
      function (e) {
        e.stopPropagation();

        $confirm.removeClass("d-none");
        $success.addClass("d-none");

        $deleteBtn.prop("disabled", false).html(`
            Delete <i class="ph-duotone ph-trash ms-1"></i>
        `);

        $modal.modal("show");
      },
    );

    $deleteBtn.on("click", function () {
      if ($(this).prop("disabled")) return;

      $(this).prop("disabled", true).html(`
            Deleting... <i class="fa-solid fa-spinner fa-spin ms-1"></i>
        `);

      deleteTimer = setTimeout(function () {
        $confirm.addClass("d-none");
        $success.removeClass("d-none");
      }, 1000);
    });

    $modal.on("hidden.bs.modal", function () {
      clearTimeout(deleteTimer);

      $confirm.removeClass("d-none");
      $success.addClass("d-none");

      $deleteBtn.prop("disabled", false).html(`
            Delete <i class="ph-duotone ph-trash ms-1"></i>
        `);
    });
  }

  //  add address
  function initAddAddress() {
    const $form = $("#addressAddForm");

    if (!$form.length) return;

    const $button = $("#addressAddSubmit");
    const $modal = $("#addAddressModal");

    let submitTimer;

    function validateField($input) {
      const value = $input.val().trim();
      const name = $input.attr("name");

      let error = "";

      if ($input.prop("required") && !value) {
        error = "This field is required.";
      }

      if (!error && ["firstName", "lastName"].includes(name) && value) {
        if (value.length < 2) {
          error = "Please enter at least 2 characters.";
        } else if (!/^[\p{L}\s'-]+$/u.test(value)) {
          error = "Please enter a valid name.";
        }
      }

      if (!error && name === "phone" && value) {
        const phone = value.replace(/[\s()-]/g, "");

        if (!/^(?:\+91)?[6-9]\d{9}$/.test(phone)) {
          error = "Please enter a valid 10-digit mobile number.";
        }
      }

      if (!error && name === "pincode" && value) {
        if (!/^[1-9]\d{5}$/.test(value)) {
          error = "Please enter a valid 6-digit pincode.";
        }
      }

      if (!error && name === "town" && value) {
        if (value.length < 2) {
          error = "Locality must contain at least 2 characters.";
        }
      }

      if (!error && name === "address" && value) {
        if (value.length < 5) {
          error = "Please enter a complete address.";
        } else if (value.length > 200) {
          error = "Address cannot exceed 200 characters.";
        }
      }

      if (!error && name === "landmark" && value) {
        if (value.length < 2) {
          error = "Landmark must contain at least 2 characters.";
        } else if (value.length > 100) {
          error = "Landmark cannot exceed 100 characters.";
        }
      }

      const $field = $input.closest(".auth-field");
      const $error = $("#" + $input.attr("id") + "Error");

      if (error) {
        $field.removeClass("is-valid").addClass("is-invalid");

        $error.text(error);

        $input.attr("aria-invalid", "true");

        return false;
      }

      $field.removeClass("is-invalid");

      $error.text("");

      $field.toggleClass("is-valid", !!value);

      $input.attr("aria-invalid", "false");

      return true;
    }

    $form.on("input blur", "input:not([type=checkbox])", function () {
      const $input = $(this);
      const $field = $input.closest(".auth-field");

      if ($field.hasClass("is-invalid") || $field.hasClass("is-valid")) {
        validateField($input);
      }
    });

    $form.on("submit", function (e) {
      e.preventDefault();

      if ($button.prop("disabled")) return;

      clearTimeout(submitTimer);

      let isValid = true;

      $form.find("input:not([type=checkbox])").each(function () {
        if (!validateField($(this))) {
          isValid = false;
        }
      });

      if (!isValid) {
        $form
          .find(".is-invalid")
          .first()
          .find("input")
          .first()
          .trigger("focus");

        return;
      }

      const originalText = $button.html();

      $button.prop("disabled", true);

      $button.html(`
        Adding...
        <i class="fa-solid fa-spinner fa-spin me-1"
            aria-hidden="true"></i>
        `);

      submitTimer = setTimeout(function () {
        $button.prop("disabled", false).html(originalText);

        $form[0].reset();

        $form.find(".auth-field").removeClass("is-valid is-invalid");

        $form.find("input").removeAttr("aria-invalid");

        $form.find(".field-error").text("");

        $modal.modal("hide");
      }, 1000);
    });

    $form.on("reset", function () {
      clearTimeout(submitTimer);

      setTimeout(function () {
        $form.find(".auth-field").removeClass("is-valid is-invalid");

        $form.find("input").removeAttr("aria-invalid");

        $form.find(".field-error").text("");

        $button.prop("disabled", false).html(`
                Save Address
                <i class="fa-solid fa-location-dot ms-1"></i>
            `);
      }, 0);
    });

    $modal.on("hidden.bs.modal", function () {
      if ($button.prop("disabled")) {
        clearTimeout(submitTimer);

        $button.prop("disabled", false).html(`
                Save Address
                <i class="fa-solid fa-location-dot ms-1"></i>
            `);
      }
    });
  }

  // password change
  function initChangePassword() {
    const $form = $("#changePasswordForm");

    if (!$form.length) return;

    const $fields = $form.find(".auth-field");
    const $button = $form.find(".auth-submit");
    const $message = $form.find(".auth-message");

    function validateField($field) {
      const $input = $field.find("input").first();

      if (!$input.length) return true;

      const value = $input.val().trim();
      const id = $input.attr("id");

      let error = "";

      if (!value) {
        error = "This field is required.";
      }

      if (!error && id === "oldPassword") {
        if (value.length < 8) {
          error = "Old password must be at least 8 characters.";
        }
      }

      if (!error && id === "newPassword") {
        const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8}$/;

        if (!passwordRegex.test(value)) {
          error =
            "Password must be exactly 8 characters with letters and numbers.";
        }

        if (!error && value === $("#oldPassword").val().trim()) {
          error = "New password must be different from old password.";
        }
      }

      if (!error && id === "confPassword") {
        if (value !== $("#newPassword").val().trim()) {
          error = "New passwords do not match.";
        }
      }

      const $error = $field.find(".field-error");

      if (error) {
        $field.removeClass("is-valid").addClass("is-invalid");

        $error.text(error);

        $input.attr("aria-invalid", "true");

        return false;
      }

      $field.removeClass("is-invalid").addClass("is-valid");

      $error.text("");

      $input.attr("aria-invalid", "false");

      return true;
    }

    $form.on("input blur", "input", function () {
      const id = this.id;

      const $field = $(this).closest(".auth-field");

      if ($field.hasClass("is-invalid") || $field.hasClass("is-valid")) {
        validateField($field);
      }

      if (id === "oldPassword" && $("#newPassword").val()) {
        validateField($("#newPassword").closest(".auth-field"));
      }

      if (id === "newPassword") {
        if ($("#confPassword").val()) {
          validateField($("#confPassword").closest(".auth-field"));
        }
      }
    });

    $form.on("submit", function (e) {
      e.preventDefault();

      if ($button.prop("disabled")) return;

      let isValid = true;

      $message.removeClass("is-success is-error").hide().empty();

      $fields.each(function () {
        if (!validateField($(this))) {
          isValid = false;
        }
      });

      if (!isValid) {
        $form.find(".is-invalid").first().find("input").trigger("focus");

        return;
      }

      const originalText = $button.html();

      $button.prop("disabled", true);

      $button.html(`
            <i class="fa-solid fa-spinner fa-spin"></i>
            Submitting...
        `);

      setTimeout(function () {
        $button.prop("disabled", false);

        $button.html(originalText);

        $message
          .removeClass("is-error")
          .addClass("is-success")
          .html(
            `
                    <i class="fa-solid fa-circle-check"></i>
                    Password changed successfully!
                `,
          )
          .fadeIn(200);

        $form[0].reset();

        $fields.removeClass("is-valid is-invalid");

        $fields.find(".field-error").text("");

        $fields.find("input").removeAttr("aria-invalid");
      }, 1000);
    });
  }

  // account delete
  function deleteAccount() {
    const $modal = $("#deleteAccountModal");
    const $confirm = $("#accountDeleteConfirm");
    const $success = $("#accountDeleteSuccess");
    const $deleteBtn = $("#confirmAccountDelete");

    let deleteTimer;

    $("#deleteAccount").on("click", function () {
      $confirm.removeClass("d-none");
      $success.addClass("d-none");

      $deleteBtn.prop("disabled", false).html(`
            Delete <i class="ph-duotone ph-trash ms-1"></i>
        `);

      $modal.modal("show");
    });

    $deleteBtn.on("click", function () {
      if ($(this).prop("disabled")) return;

      $(this).prop("disabled", true).html(`
            Deleting... <i class="fa-solid fa-spinner fa-spin ms-1"></i>
        `);

      deleteTimer = setTimeout(function () {
        $confirm.addClass("d-none");

        $success.removeClass("d-none");
      }, 1000);
    });

    $modal.on("hidden.bs.modal", function () {
      clearTimeout(deleteTimer);

      $confirm.removeClass("d-none");

      $success.addClass("d-none");

      $deleteBtn.prop("disabled", false).html(`
            Delete <i class="ph-duotone ph-trash ms-1"></i>
        `);
    });
  }

  // logoutmodal
  function deleteAccount() {
    const $modal = $("#deleteAccountModal");
    const $confirm = $("#accountDeleteConfirm");
    const $success = $("#accountDeleteSuccess");
    const $deleteBtn = $("#confirmAccountDelete");

    let deleteTimer;

    $("#deleteAccount").on("click", function () {
      $confirm.removeClass("d-none");
      $success.addClass("d-none");

      $deleteBtn.prop("disabled", false).html(`
            Delete <i class="ph-duotone ph-trash ms-1"></i>
        `);

      $modal.modal("show");
    });

    $deleteBtn.on("click", function () {
      if ($(this).prop("disabled")) return;

      $(this).prop("disabled", true).html(`
            Deleting... <i class="fa-solid fa-spinner fa-spin ms-1"></i>
        `);

      deleteTimer = setTimeout(function () {
        $confirm.addClass("d-none");

        $success.removeClass("d-none");
      }, 1000);
    });

    $modal.on("hidden.bs.modal", function () {
      clearTimeout(deleteTimer);

      $confirm.removeClass("d-none");

      $success.addClass("d-none");

      $deleteBtn.prop("disabled", false).html(`
            Delete <i class="ph-duotone ph-trash ms-1"></i>
        `);
    });
  }

  // copy button
  function copyOrderCode() {
    $(document).on("click", ".copyBtn", function () {
      const $btn = $(this);
      const $icon = $btn.find("i");
      const $text = $btn.find("span");
      const code = $btn.siblings(".orderCode").text().trim();

      if (!code || $btn.data("copying")) return;

      $btn.data("copying", true);

      const success = () => {
        $icon.removeClass("fa-clone").addClass("fa-check");
        $text.text("Copied!");
        $btn.addClass("copied");

        setTimeout(() => {
          $icon.removeClass("fa-check").addClass("fa-clone");
          $text.text("Copy");
          $btn.removeClass("copied").removeData("copying");
        }, 2000);
      };

      const fallback = () => {
        const textarea = document.createElement("textarea");
        textarea.value = code;
        textarea.style.cssText =
          "position:fixed;opacity:0;pointer-events:none;";
        document.body.appendChild(textarea);
        textarea.select();

        let copied = false;

        try {
          copied = document.execCommand("copy");
        } catch (err) {}

        textarea.remove();

        if (copied) {
          success();
        } else {
          $btn.removeData("copying");
          console.error("Unable to copy order code.");
        }
      };

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(code).then(success).catch(fallback);
      } else {
        fallback();
      }
    });
  }

  //   Boot
  $(function () {
    [
      initAnnouncementBar,
      initScrollEffects,
      initTabTitle,
      initDrawer,
      initNavbarLinks,
      initMisc,
      setActiveFooterLink,
      initPromotionModal,
      initDoozoAuth,
      initPasswordRecovery,
      initSliders,
      initVideoControl,
      initSortIcon,
      initProductGallery,
      initProductTabs,
      initQuantity,
      initShare,
      initReviewForm,
      reviewGallery,
      customerReviewList,
      initContact,
      cartCounter,
      moveToWishlist,
      productWishlist,
      profileEdit,
      toggleAddress,
      deleteAddress,
      initAddAddress,
      initChangePassword,
      deleteAccount,
      copyOrderCode,
    ].forEach((init) => {
      try {
        init();
      } catch (err) {
        console.error(`[site] ${init.name} failed:`, err);
      }
    });
  });
})(jQuery, window, document);
