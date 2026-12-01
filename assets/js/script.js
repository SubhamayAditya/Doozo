$(document).ready(function () {
  // Rotate announcement bar messages
  var $msgs = $(".topHeader span");
  if ($msgs.length > 1) {
    setInterval(function () {
      var $current = $msgs.filter(":visible");
      var $next = $current.next("span").length
        ? $current.next("span")
        : $msgs.first();
      $current.fadeOut(400, function () {
        $next.fadeIn(400);
      });
    }, 3500);
  }

  $(".currentYear").text(new Date().getFullYear());

  // Soft shadow under the sticky header once the page scrolls
  var $header = $("header");
  function onScroll() {
    $header.toggleClass("is-scrolled", window.scrollY > 4);
  }
  $(window).on("scroll", onScroll);
  onScroll();
});

// "Come back" tab title
var originalTitle = document.title;
var titleInterval;
var toggleMessages = ["🧢 Come back!", "Your DOOZO style is waiting 😎"];
var messageIndex = 0;

document.addEventListener("visibilitychange", function () {
  if (document.hidden) {
    messageIndex = 0;
    titleInterval = setInterval(function () {
      document.title = toggleMessages[messageIndex];
      messageIndex = (messageIndex + 1) % toggleMessages.length;
    }, 1000);
  } else {
    clearInterval(titleInterval);
    document.title = originalTitle;
  }
});

// Mobile slide-in drawer
(function () {
  var drawer = document.getElementById("mainMenu");
  var scrim = document.getElementById("menuScrim");
  var openBtn = document.getElementById("menuOpen");
  var closeBtn = document.getElementById("menuClose");
  if (!drawer || !openBtn) return;

  function setOpen(open) {
    drawer.classList.toggle("is-open", open);
    scrim.classList.toggle("is-open", open);
    document.body.classList.toggle("menu-open", open);
    openBtn.setAttribute("aria-expanded", open ? "true" : "false");
    openBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    if (open) closeBtn.focus();
    else openBtn.focus({ preventScroll: true });
  }

  openBtn.addEventListener("click", function () {
    setOpen(true);
  });
  closeBtn.addEventListener("click", function () {
    setOpen(false);
  });
  scrim.addEventListener("click", function () {
    setOpen(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && drawer.classList.contains("is-open"))
      setOpen(false);
  });
  window.addEventListener("resize", function () {
    if (window.innerWidth >= 992 && drawer.classList.contains("is-open"))
      setOpen(false);
  });
})();

document
  .querySelectorAll('.navbar .dropdown-toggle[href="all-caps.html"]')
  .forEach(function (link) {
    link.addEventListener("click", function (event) {
      if (window.matchMedia("(min-width: 992px) and (hover: hover)").matches) {
        event.preventDefault();
        event.stopPropagation();
        window.location.assign(link.href);
      }
    });
  });

// Focus the search box when the mobile search modal opens
$(document).on("shown.bs.modal", "#searchBox", function () {
  $(this).find("input").trigger("focus");
});

// scroll to top
$(function () {
  const $btn = $("#scrollTopBtn");

  $(window)
    .on("scroll", function () {
      $btn.toggleClass("show", window.scrollY > 300);
    })
    .trigger("scroll");

  $btn.on("click", function () {
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    window.scrollTo({
      top: 0,
      behavior: reduceMotion ? "instant" : "smooth",
    });
  });
});

// hero slider
$(function () {
  $(".heroSlider").slick({
    dots: true,
    arrows: true,
    infinite: true,
    autoplay: true,
    autoplaySpeed: 4000,
    speed: 600,
    slidesToShow: 1,
    slidesToScroll: 1,
    adaptiveHeight: false,
    responsive: [
      {
        breakpoint: 750,
        settings: { arrows: false },
      },
    ],
  });
});

// Video button
$(function () {
  var $video = $(".video-section video");
  var $btn = $(".video-section .controls");

  // Check if video and button exist
  if (!$video.length || !$btn.length) return;

  var video = $video.get(0);
  var $icon = $btn.find("i");

  // Keep icon in sync with video state
  function showPause() {
    $icon.removeClass("fa-play").addClass("fa-pause");
    $btn.attr("aria-label", "Pause video");
  }

  function showPlay() {
    $icon.removeClass("fa-pause").addClass("fa-play");
    $btn.attr("aria-label", "Play video");
  }

  // Video events
  $video.on("play playing", showPause);
  $video.on("pause ended", showPlay);

  // Toggle video on button click
  $btn.on("click", function () {
    if (video.paused) {
      video.play();
    } else {
      video.pause();
    }
  });
});

// testimonial
$(function () {
  $(".testimonial-slider").slick({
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
});

// shorting Icon
$(document).ready(function () {
  $("#productShort").on("change", function () {
    const selectedValue = $(this).val();
    const sortIcon = $("#sortIcon");

    const icons = {
      "": "fa-arrow-down-short-wide",
      "a-z": "fa-arrow-down-a-z",
      "z-a": "fa-arrow-down-z-a",
      priceHL: "fa-arrow-down-wide-short",
      priceLH: "fa-arrow-up-wide-short",
    };

    sortIcon.removeClass(
      "fa-arrow-down-short-wide fa-arrow-down-a-z fa-arrow-down-z-a fa-arrow-down-wide-short fa-arrow-up-wide-short",
    );

    sortIcon.addClass(icons[selectedValue] || "fa-arrow-down-short-wide");
  });
});

// product area
// $(function () {
//   const $gallery = $(".product-gallery");
//   if (!$gallery.length) return;

//   const $track = $gallery.find(".thumbnail-track");
//   const $viewport = $gallery.find(".product-thumbnails");
//   const $mainImage = $gallery.find("#productMainImage");
//   const $prev = $gallery.find(".gallery-prev");
//   const $next = $gallery.find(".gallery-next");

//   const $originalThumbs = $track.children(".product-thumb");

//   if (
//     !$track.length ||
//     !$viewport.length ||
//     !$mainImage.length ||
//     !$originalThumbs.length
//   ) {
//     return;
//   }

//   const totalItems = $originalThumbs.length;
//   const desktopVisibleItems = 5;
//   const mobileVisibleItems = 3;

//   let visibleItems = desktopVisibleItems;
//   const animationSpeed = 350;

//   let currentIndex = totalItems;
//   let itemSize = 0;
//   let gap = 10;
//   let isMobile = false;
//   let isAnimating = false;
//   let resizeTimer;

//   function updateMainImage($thumb) {
//     const imageSrc = $thumb.data("image");
//     const imageAlt = $thumb.find("img").attr("alt") || "Product image";

//     if (!imageSrc) return;

//     $mainImage.attr({
//       src: imageSrc,
//       alt: imageAlt,
//     });

//     $originalThumbs.removeClass("active").attr("aria-pressed", "false");

//     $thumb.addClass("active").attr("aria-pressed", "true");
//   }

//   function setTrackPosition(animate = false) {
//     const offset = currentIndex * (itemSize + gap);
//     const direction = isMobile ? "X" : "Y";

//     $track.css({
//       transition: animate ? `transform ${animationSpeed}ms ease` : "none",
//       transform: `translate${direction}(-${offset}px)`,
//     });
//   }

//   function initializeGallery() {
//     isMobile = window.innerWidth <= 991;
//     visibleItems = isMobile ? mobileVisibleItems : desktopVisibleItems;

//     isAnimating = false;

//     $track.children(".clone").remove();

//     $originalThumbs.css({
//       width: "",
//       height: "",
//     });

//     if (totalItems > visibleItems) {
//       const $leadingClones = $originalThumbs.clone().addClass("clone").attr({
//         "aria-hidden": "true",
//         tabindex: "-1",
//       });

//       const $trailingClones = $originalThumbs.clone().addClass("clone").attr({
//         "aria-hidden": "true",
//         tabindex: "-1",
//       });

//       $track.prepend($leadingClones);
//       $track.append($trailingClones);
//     }

//     gap =
//       parseFloat(isMobile ? $track.css("column-gap") : $track.css("row-gap")) ||
//       10;

//     if (isMobile) {
//       const viewportWidth = $viewport.width();

//       itemSize = (viewportWidth - gap * (visibleItems - 1)) / visibleItems;

//       $track.children(".product-thumb").css({
//         width: itemSize + "px",
//         height: itemSize + "px",
//       });

//       $viewport.css({
//         height: itemSize + "px",
//       });

//       $prev.attr("aria-label", "Previous product images");
//       $next.attr("aria-label", "Next product images");

//       $prev.find("i").removeClass("fa-chevron-up").addClass("fa-chevron-left");

//       $next
//         .find("i")
//         .removeClass("fa-chevron-down")
//         .addClass("fa-chevron-right");
//     } else {
//       itemSize = 73;

//       $track.children(".product-thumb").css({
//         width: "76px",
//         height: itemSize + "px",
//       });

//       $viewport.css({
//         width: "76px",
//         height: `${itemSize * visibleItems + gap * (visibleItems - 1)}px`,
//       });

//       $prev.attr("aria-label", "Previous product images");
//       $next.attr("aria-label", "Next product images");

//       $prev.find("i").removeClass("fa-chevron-left").addClass("fa-chevron-up");

//       $next
//         .find("i")
//         .removeClass("fa-chevron-right")
//         .addClass("fa-chevron-down");
//     }

//     const hasNavigation = totalItems > visibleItems;

//     $prev.toggle(hasNavigation);
//     $next.toggle(hasNavigation);

//     currentIndex = totalItems;

//     setTrackPosition(false);
//   }

//   function moveGallery(direction) {
//     if (isAnimating || totalItems <= visibleItems || !itemSize) {
//       return;
//     }

//     isAnimating = true;

//     currentIndex += direction;

//     setTrackPosition(true);
//   }

//   $track.on("transitionend", function (event) {
//     if (event.target !== $track[0]) return;

//     if (currentIndex >= totalItems * 2) {
//       currentIndex = totalItems;
//       setTrackPosition(false);
//     } else if (currentIndex < totalItems) {
//       currentIndex = totalItems * 2 - 1;
//       setTrackPosition(false);
//     }

//     isAnimating = false;
//   });

//   $gallery.on("click", ".product-thumb:not(.clone)", function () {
//     updateMainImage($(this));
//   });

//   $prev.on("click", function () {
//     moveGallery(-1);
//   });

//   $next.on("click", function () {
//     moveGallery(1);
//   });

//   initializeGallery();

//   $(window).on("resize", function () {
//     clearTimeout(resizeTimer);

//     resizeTimer = setTimeout(function () {
//       initializeGallery();
//     }, 150);
//   });
// });

// Product Gallery
$(function () {
  const $gallery = $(".product-gallery");
  if (!$gallery.length) return;

  const $track = $gallery.find(".thumbnail-track");
  const $viewport = $gallery.find(".product-thumbnails");
  const $mainImage = $gallery.find("#productMainImage");
  const $prev = $gallery.find(".gallery-prev");
  const $next = $gallery.find(".gallery-next");

  const $originalThumbs = $track.children(".product-thumb");

  if (
    !$track.length ||
    !$viewport.length ||
    !$mainImage.length ||
    !$originalThumbs.length
  ) {
    return;
  }

  const totalItems = $originalThumbs.length;
  const desktopVisibleItems = 5;
  const mobileVisibleItems = 3;

  const animationSpeed = 350;

  let visibleItems = desktopVisibleItems;
  let currentIndex = 0;
  let itemSize = 0;
  let gap = 10;
  let isMobile = false;
  let isAnimating = false;
  let maxIndex = 0;
  let resizeTimer;

  function updateMainImage($thumb) {
    const imageSrc = $thumb.data("image");
    const imageAlt = $thumb.find("img").attr("alt") || "Product image";

    if (!imageSrc) return;

    $mainImage.attr({
      src: imageSrc,
      alt: imageAlt,
    });

    $originalThumbs.removeClass("active").attr("aria-pressed", "false");

    $thumb.addClass("active").attr("aria-pressed", "true");
  }

  function setTrackPosition(animate = false) {
    const offset = currentIndex * (itemSize + gap);
    const direction = isMobile ? "X" : "Y";

    $track.css({
      transition: animate ? `transform ${animationSpeed}ms ease` : "none",
      transform: `translate${direction}(-${offset}px)`,
    });
  }

  function updateNavigation() {
    $prev.prop("disabled", currentIndex === 0);
    $next.prop("disabled", currentIndex >= maxIndex);
  }

  function initializeGallery() {
    isMobile = window.innerWidth <= 991;
    visibleItems = isMobile ? mobileVisibleItems : desktopVisibleItems;

    isAnimating = false;

    $track.css({
      transition: "none",
      transform: "none",
    });

    $originalThumbs.css({
      width: "",
      height: "",
    });

    gap =
      parseFloat(isMobile ? $track.css("column-gap") : $track.css("row-gap")) ||
      10;

    if (isMobile) {
      const viewportWidth = $viewport.width();

      itemSize = (viewportWidth - gap * (visibleItems - 1)) / visibleItems;

      $originalThumbs.css({
        width: itemSize + "px",
        height: itemSize + "px",
      });

      $viewport.css({
        height: itemSize + "px",
      });

      $prev.attr("aria-label", "Previous product images");
      $next.attr("aria-label", "Next product images");

      $prev.find("i").removeClass("fa-chevron-up").addClass("fa-chevron-left");

      $next
        .find("i")
        .removeClass("fa-chevron-down")
        .addClass("fa-chevron-right");
    } else {
      itemSize = 73;

      $originalThumbs.css({
        width: "76px",
        height: itemSize + "px",
      });

      $viewport.css({
        width: "76px",
        height: `${itemSize * visibleItems + gap * (visibleItems - 1)}px`,
      });

      $prev.attr("aria-label", "Previous product images");
      $next.attr("aria-label", "Next product images");

      $prev.find("i").removeClass("fa-chevron-left").addClass("fa-chevron-up");

      $next
        .find("i")
        .removeClass("fa-chevron-right")
        .addClass("fa-chevron-down");
    }

    maxIndex = Math.max(0, totalItems - visibleItems);

    currentIndex = 0;

    const hasNavigation = totalItems > visibleItems;

    $prev.toggle(hasNavigation);
    $next.toggle(hasNavigation);

    setTrackPosition(false);
    updateNavigation();
  }

  function moveGallery(direction) {
    if (isAnimating || !itemSize) return;

    const nextIndex = currentIndex + direction;

    // Stop at the first and last available positions.
    if (nextIndex < 0 || nextIndex > maxIndex) return;

    currentIndex = nextIndex;
    isAnimating = true;

    setTrackPosition(true);
    updateNavigation();
  }

  $track.on("transitionend", function (event) {
    if (event.target !== $track[0]) return;

    isAnimating = false;
    updateNavigation();
  });

  $gallery.on("click", ".product-thumb", function () {
    updateMainImage($(this));
  });

  $prev.on("click", function () {
    moveGallery(-1);
  });

  $next.on("click", function () {
    moveGallery(1);
  });

  initializeGallery();

  $(window).on("resize", function () {
    clearTimeout(resizeTimer);

    resizeTimer = setTimeout(function () {
      initializeGallery();
    }, 150);
  });
});

// Product information tabs / mobile accordion
(function () {
  var tabBox = document.getElementById("product-info-tabs");
  if (!tabBox) return;

  var tabList = tabBox.querySelector(".tab-list");
  var tabPanelsContainer = tabBox.querySelector(".tab-panels");
  var buttons = Array.from(tabBox.querySelectorAll(".tab-button"));
  var panels = Array.from(tabBox.querySelectorAll(".tab-panel"));
  var desktopQuery = window.matchMedia("(min-width: 992px)");
  var activeName = "features";

  function setDesktopLayout() {
    tabPanelsContainer.style.display = "";
    panels.forEach(function (panel) {
      tabPanelsContainer.appendChild(panel);
    });

    buttons.forEach(function (button) {
      button.setAttribute("role", "tab");
      button.removeAttribute("aria-expanded");
    });
    panels.forEach(function (panel) {
      panel.setAttribute("role", "tabpanel");
    });
  }

  function setMobileLayout() {
    buttons.forEach(function (button) {
      var name = button.dataset.tab;
      var panel = tabBox.querySelector('[data-panel="' + name + '"]');
      button.setAttribute("role", "button");
      button.setAttribute(
        "aria-expanded",
        name === activeName ? "true" : "false",
      );
      tabList.appendChild(button);
      tabList.appendChild(panel);
      panel.setAttribute("role", "region");
    });
  }

  function activate(name, allowToggle) {
    if (allowToggle && desktopQuery.matches === false && activeName === name) {
      activeName = null;
    } else {
      activeName = name;
    }

    buttons.forEach(function (button) {
      var selected = button.dataset.tab === activeName;
      button.classList.toggle("is-active", selected);
      button.setAttribute("aria-selected", selected ? "true" : "false");
      if (!desktopQuery.matches) {
        button.setAttribute("aria-expanded", selected ? "true" : "false");
      }
    });

    panels.forEach(function (panel) {
      var selected = panel.dataset.panel === activeName;
      panel.classList.toggle("is-active", selected);
      panel.hidden = !selected;
    });
  }

  buttons.forEach(function (button) {
    button.addEventListener("click", function () {
      activate(button.dataset.tab, true);
    });

    button.addEventListener("keydown", function (event) {
      if (!desktopQuery.matches) return;
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;

      event.preventDefault();
      var index = buttons.indexOf(button);
      var direction = event.key === "ArrowRight" ? 1 : -1;
      var next = (index + direction + buttons.length) % buttons.length;
      activate(buttons[next].dataset.tab, false);
      buttons[next].focus();
    });
  });

  function updateLayout() {
    if (desktopQuery.matches) setDesktopLayout();
    else setMobileLayout();
    activate(activeName || "description", false);
  }

  desktopQuery.addEventListener("change", updateLayout);
  updateLayout();
})();

$(document).on("click", ".quantity-plus", function () {
  let input = $(this).siblings('input[type="number"]');
  let value = parseInt(input.val()) || 1;
  let max = parseInt(input.attr("max")) || Infinity;

  if (value < max) {
    input.val(value + 1).trigger("change");
  }
});

$(document).on("click", ".quantity-minus", function () {
  let input = $(this).siblings('input[type="number"]');
  let value = parseInt(input.val()) || 1;
  let min = parseInt(input.attr("min")) || 1;

  if (value > min) {
    input.val(value - 1).trigger("change");
  }
});

$(".shareBtn").on("click", function () {
  const shareData = {
    title: document.title,
    text: "Check out this page!",
    url: window.location.href,
  };

  if (navigator.share) {
    navigator
      .share(shareData)
      .then(() => console.log("Shared successfully"))
      .catch((error) => console.log("Sharing cancelled:", error));
  } else {
    // Fallback: Copy URL
    navigator.clipboard
      .writeText(window.location.href)
      .then(() => alert("Link copied to clipboard!"))
      .catch(() => alert("Unable to copy link."));
  }
});
