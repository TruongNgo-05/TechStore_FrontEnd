// TÌM KIẾM PHIM
function searchMovies() {
    var input = document.getElementById("search").value.toLowerCase();
    var items = document.querySelectorAll(".sanphamcon");
    
    // Ẩn các category khi tìm kiếm
    var categories = document.querySelectorAll('.category');
    categories.forEach(function(cat) {
        cat.style.display = 'none'; // Ẩn các thể loại
    });

    // Hiển thị container kết quả tìm kiếm
    document.querySelector('.container').style.display = 'block';

    // Kiểm tra từng item phim và hiển thị nếu có kết quả khớp
    items.forEach(function(item) {
        var title = item.querySelector("p").innerText.toLowerCase();
        if (title.includes(input)) {
            item.style.display = "flex"; // Hiển thị phim nếu có kết quả tìm kiếm
        } else {
            item.style.display = "none"; // Ẩn phim không khớp
        }
    });
}
// LỌC THEO THỂ LOẠI & VÙNG
// Biến toàn cục lưu trạng thái đã chọn
let currentCategory = 'all';
let currentRegion = 'all';

// Gọi khi người dùng chọn thể loại
function selectCategory(category) {
    currentCategory = category;
    filterMovies(currentCategory, currentRegion);
}

// Gọi khi người dùng chọn vùng
function selectRegion(region) {
    currentRegion = region;
    filterMovies(currentCategory, currentRegion);
}

// Hàm lọc phim
// Trang chủ: Hiện category, ẩn danh sách phim
function showHome() {
    const categories = document.querySelectorAll('.category');
    categories.forEach(cat => cat.style.display = 'block');

    const container = document.querySelector('.container');
    if (container) container.style.display = 'none';
}

// Hiện tất cả phim: Ẩn category, hiện container, hiện toàn bộ phim
function showAllMovies() {
    const container = document.querySelector('.container');
    if (container) container.style.display = 'block';

    const categories = document.querySelectorAll('.category');
    categories.forEach(cat => cat.style.display = 'none');

    const items = document.querySelectorAll(".sanphamcon");
    items.forEach(item => item.style.display = "flex");
}

// Lọc phim theo category và region
function filterMovies(category, region) {
    showAllMovies(); // Đảm bảo container hiện và category ẩn

    const items = document.querySelectorAll(".sanphamcon");

    items.forEach(function(item) {
        const itemCategory = item.getAttribute("data-category");
        const itemRegion = item.getAttribute("data-region");

        const matchCategory = (category === 'all' || category === itemCategory);
        const matchRegion = (region === 'all' || region === itemRegion);

        if (matchCategory && matchRegion) {
            item.style.display = "flex";
        } else {
            item.style.display = "none";
        }
    });
}

// nut dieu huong
document.addEventListener("DOMContentLoaded", function () {
        // Lặp qua tất cả các danh mục
        document.querySelectorAll(".category").forEach(function (category) {
            const movieContainer = category.querySelector(".movies");
            const btnNext = category.querySelector(".btn-nav.next");
            const btnPrev = category.querySelector(".btn-nav.prev");
            const scrollAmount = 220; // số pixel cuộn mỗi lần (đủ 1 movie + khoảng cách)

            btnNext.addEventListener("click", function () {
                movieContainer.scrollBy({
                    left: scrollAmount,
                    behavior: 'smooth'
                });
            });

            btnPrev.addEventListener("click", function () {
                movieContainer.scrollBy({
                    left: -scrollAmount,
                    behavior: 'smooth'
                });
            });
        });
    });
//mo link  phim
  document.addEventListener("DOMContentLoaded", function () {
        const buttons = document.querySelectorAll(".watch-button");

        buttons.forEach(button => {
            button.addEventListener("click", function () {
                const link = this.getAttribute("data-link");
                window.open(link, "_blank"); // Mở trong tab mới
            });
        });
    });
  document.querySelectorAll('.btn-xemngay').forEach(btn => {
    btn.addEventListener('click', function() {
        const link = this.getAttribute('data-link');
        window.open(link, '_blank');
    });
});

