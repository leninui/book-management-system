// 图书管理系统

// 当前存储位置
let currentStorage = localStorage;

// 初始化图书数据
function initBooks() {
    if (!currentStorage.getItem('books')) {
        currentStorage.setItem('books', JSON.stringify([]));
    }
}

// 获取所有图书
function getBooks() {
    return JSON.parse(currentStorage.getItem('books'));
}

// 保存图书
function saveBooks(books) {
    currentStorage.setItem('books', JSON.stringify(books));
}

// 切换存储位置
function changeStorage() {
    const select = document.getElementById('storage-select');
    const statusDiv = document.getElementById('storage-status');
    
    const storageType = select.value;
    
    if (storageType === 'localStorage') {
        currentStorage = localStorage;
        statusDiv.textContent = '存储位置已切换到本地存储（持久化）';
    } else if (storageType === 'sessionStorage') {
        currentStorage = sessionStorage;
        statusDiv.textContent = '存储位置已切换到会话存储（临时）';
    }
    
    // 初始化当前存储位置的数据
    initBooks();
    // 重新渲染图书列表
    renderBooks();
}

// 添加图书
function addBook(book) {
    const books = getBooks();
    book.id = Date.now().toString();
    books.push(book);
    saveBooks(books);
    renderBooks();
}

// 更新图书
function updateBook(id, updatedBook) {
    const books = getBooks();
    const index = books.findIndex(book => book.id === id);
    if (index !== -1) {
        books[index] = { ...books[index], ...updatedBook };
        saveBooks(books);
        renderBooks();
    }
}

// 删除图书
function deleteBook(id) {
    const books = getBooks();
    const filteredBooks = books.filter(book => book.id !== id);
    saveBooks(filteredBooks);
    renderBooks();
}

// 渲染图书列表
function renderBooks() {
    const books = getBooks();
    const container = document.getElementById('books-container');
    
    if (books.length === 0) {
        container.innerHTML = '<p>暂无图书</p>';
        return;
    }
    
    container.innerHTML = '';
    
    books.forEach(book => {
        const bookItem = document.createElement('div');
        bookItem.className = 'book-item';
        bookItem.innerHTML = `
            <div class="book-info">
                <h3>${book.title}</h3>
                <p>作者: ${book.author} | 出版年份: ${book.year}</p>
            </div>
            <div class="book-actions">
                <button class="edit-btn" onclick="editBook('${book.id}')">编辑</button>
                <button class="delete-btn" onclick="deleteBook('${book.id}')">删除</button>
            </div>
        `;
        container.appendChild(bookItem);
    });
}

// 编辑图书
function editBook(id) {
    const books = getBooks();
    const book = books.find(book => book.id === id);
    if (book) {
        document.getElementById('title').value = book.title;
        document.getElementById('author').value = book.author;
        document.getElementById('year').value = book.year;
        
        // 保存当前编辑的图书ID
        document.getElementById('book-form').dataset.bookId = id;
    }
}

// 表单提交处理
document.getElementById('book-form').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const title = document.getElementById('title').value;
    const author = document.getElementById('author').value;
    const year = document.getElementById('year').value;
    
    const book = { title, author, year };
    
    const bookId = this.dataset.bookId;
    if (bookId) {
        // 更新图书
        updateBook(bookId, book);
        // 清除编辑状态
        delete this.dataset.bookId;
    } else {
        // 添加新图书
        addBook(book);
    }
    
    // 重置表单
    this.reset();
});

// 导入图书
function importBooks() {
    const fileInput = document.getElementById('file-input');
    const statusDiv = document.getElementById('import-status');
    
    if (!fileInput.files.length) {
        statusDiv.className = 'error';
        statusDiv.textContent = '请选择一个文件';
        return;
    }
    
    const file = fileInput.files[0];
    const reader = new FileReader();
    
    reader.onload = function(e) {
        try {
            let books = [];
            
            if (file.name.endsWith('.json')) {
                // 解析JSON文件
                books = JSON.parse(e.target.result);
                if (!Array.isArray(books)) {
                    throw new Error('JSON文件格式错误，应包含图书数组');
                }
            } else if (file.name.endsWith('.csv')) {
                // 解析CSV文件
                const csvContent = e.target.result;
                const lines = csvContent.split('\n');
                // 跳过表头
                for (let i = 1; i < lines.length; i++) {
                    const line = lines[i].trim();
                    if (line) {
                        const [title, author, year] = line.split(',').map(item => item.trim());
                        if (title && author && year) {
                            books.push({ title, author, year });
                        }
                    }
                }
            } else {
                throw new Error('不支持的文件格式');
            }
            
            // 批量添加图书
            const existingBooks = getBooks();
            books.forEach(book => {
                book.id = Date.now().toString() + Math.random().toString(36).substr(2, 9);
                existingBooks.push(book);
            });
            
            saveBooks(existingBooks);
            renderBooks();
            
            statusDiv.className = 'success';
            statusDiv.textContent = `成功导入 ${books.length} 本图书`;
            
            // 清空文件输入
            fileInput.value = '';
            
        } catch (error) {
            statusDiv.className = 'error';
            statusDiv.textContent = `导入失败: ${error.message}`;
        }
    };
    
    reader.onerror = function() {
        statusDiv.className = 'error';
        statusDiv.textContent = '文件读取失败';
    };
    
    reader.readAsText(file);
}

// 注册service worker
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./service-worker.js')
            .then((registration) => {
                console.log('Service Worker 注册成功:', registration.scope);
            })
            .catch((error) => {
                console.log('Service Worker 注册失败:', error);
            });
    });
}

// 初始化系统
initBooks();
renderBooks();