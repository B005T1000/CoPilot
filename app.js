// Multi-post social interactions
(function(){
  document.addEventListener('DOMContentLoaded', ()=>{
    const postsContainer = document.getElementById('posts')
    const createForm = document.getElementById('create-post-form')
    const authorInput = document.getElementById('post-author')
    const textInput = document.getElementById('post-text')

    const storageKey = 'posts-state'

    function load(){
      try{
        const raw = localStorage.getItem(storageKey)
        return raw ? JSON.parse(raw) : []
      }catch(e){
        return []
      }
    }

    // Migration helper: import old single-post state (if present)
    function migrateOldState(posts){
      try{
        const oldRaw = localStorage.getItem('post-1-state')
        if((!posts || posts.length === 0) && oldRaw){
          const old = JSON.parse(oldRaw)
          const migrated = {
            id: 'p-migrated-1',
            author: 'Alice Example',
            text: 'This is a sample social media post. It supports liking and commenting.',
            created: Date.now() - 1000*60*60, // an hour ago
            likes: old.likes || 0,
            liked: !!old.liked,
            comments: old.comments || []
          }
          return [migrated]
        }
      }catch(e){
        // ignore migration errors
      }
      return posts
    }

    function save(posts){
      localStorage.setItem(storageKey, JSON.stringify(posts))
    }

  let posts = load()
  posts = migrateOldState(posts)

    function escapeHtml(s){
      return String(s)
        .replace(/&/g,'&amp;')
        .replace(/</g,'&lt;')
        .replace(/>/g,'&gt;')
        .replace(/\"/g,'&quot;')
        .replace(/'/g,'&#039;')
    }

    function createPostElement(post){
    const el = document.createElement('article')
    el.className = 'post'
    el.dataset.id = post.id
    el.innerHTML = `
      <header class="post-header">
        <div class="avatar">${escapeHtml((post.author||'U')[0])}</div>
        <div class="meta">
          <div class="name">${escapeHtml(post.author||'User')}</div>
          <div class="time">${timeAgo(post.created)}</div>
        </div>
      </header>

      <div class="post-body">${escapeHtml(post.text)}</div>

      <div class="post-actions">
        <button class="like-btn" aria-pressed="${post.liked? 'true':'false'}">${post.liked? '❤️':'🤍'} <span class="like-count">${post.likes}</span></button>
        <button class="reply-toggle">Comment</button>
      </div>

      <div class="comments-area" aria-hidden="true">
        <div class="comments-list"></div>
        <form class="comment-form">
          <input type="text" class="comment-input" placeholder="Write a comment…" aria-label="Write a comment" autocomplete="off">
          <button type="submit">Post</button>
        </form>
      </div>
    `

  // wire up events
  const likeBtn = el.querySelector('.like-btn')
    const likeCountEl = likeBtn.querySelector('.like-count')
    const replyToggle = el.querySelector('.reply-toggle')
    const commentsArea = el.querySelector('.comments-area')
    const commentsList = el.querySelector('.comments-list')
    const commentForm = el.querySelector('.comment-form')
    const commentInput = el.querySelector('.comment-input')

    function renderComments(){
      commentsList.innerHTML = ''
      (post.comments||[]).forEach(c=>{
        const div = document.createElement('div')
        div.className = 'comment'
        div.innerHTML = `<div class="c-avatar">${escapeHtml((c.name||'U')[0])}</div><div class="c-body"><strong>${escapeHtml(c.name||'User')}</strong><div>${escapeHtml(c.text)}</div></div>`
        commentsList.appendChild(div)
      })
    }

    // reflect initial liked state visually
    if(post.liked){
      likeBtn.classList.add('liked')
    } else {
      likeBtn.classList.remove('liked')
    }

    likeBtn.addEventListener('click', ()=>{
      post.liked = !post.liked
      post.likes += post.liked ? 1 : -1
      if(post.likes < 0) post.likes = 0
      likeCountEl.textContent = post.likes
      likeBtn.setAttribute('aria-pressed', String(!!post.liked))
      // update visual appearance and icon
      if(post.liked){
        likeBtn.classList.add('liked')
        likeBtn.innerHTML = `❤️ <span class="like-count">${post.likes}</span>`
      } else {
        likeBtn.classList.remove('liked')
        likeBtn.innerHTML = `🤍 <span class="like-count">${post.likes}</span>`
      }
      save(posts)
    })

    replyToggle.addEventListener('click', ()=>{
      const hidden = commentsArea.getAttribute('aria-hidden') === 'true'
      commentsArea.setAttribute('aria-hidden', String(!hidden))
    })

    commentForm.addEventListener('submit', (ev)=>{
      ev.preventDefault()
      const text = commentInput.value.trim()
      if(!text) return
      const comment = {name: 'You', text, created: Date.now()}
      post.comments = post.comments || []
      post.comments.push(comment)
      commentInput.value = ''
      renderComments()
      save(posts)
      commentsArea.setAttribute('aria-hidden','false')
    })

    renderComments()
    return el
  }

  function renderAll(){
    postsContainer.innerHTML = ''
    // if no posts, show placeholder
    if(!posts || posts.length === 0){
      const p = document.createElement('div')
      p.className = 'no-posts'
      p.textContent = 'No posts yet — be the first to post!'
      postsContainer.appendChild(p)
      return
    }

    // newest first
    posts.slice().reverse().forEach(p=>{
      postsContainer.appendChild(createPostElement(p))
    })

    // update debug post count if present
    const countEl = document.getElementById('post-count')
    if(countEl) countEl.textContent = `Posts: ${posts.length}`
  }

  function timeAgo(ts){
    const s = Math.floor((Date.now() - ts)/1000)
    if(s < 60) return `${s}s`
    if(s < 3600) return `${Math.floor(s/60)}m`
    if(s < 86400) return `${Math.floor(s/3600)}h`
    return `${Math.floor(s/86400)}d`
  }

  createForm.addEventListener('submit', (ev)=>{
    ev.preventDefault()
    const text = textInput.value.trim()
    if(!text) return
    const author = (authorInput.value || 'User').trim() || 'User'
    const newPost = {
      id: 'p-' + Date.now() + '-' + Math.random().toString(36).slice(2,8),
      author,
      text,
      created: Date.now(),
      likes: 0,
      liked: false,
      comments: []
    }
    posts.push(newPost)
    save(posts)
    textInput.value = ''
    authorInput.value = ''
    renderAll()
  })

    // debug controls
    const refreshBtn = document.getElementById('refresh-posts')
    const showStorageBtn = document.getElementById('show-storage')
    const storageOutput = document.getElementById('storage-output')
    if(refreshBtn){
      refreshBtn.addEventListener('click', ()=>{
        posts = load()
        posts = migrateOldState(posts)
        renderAll()
      })
    }
    if(showStorageBtn){
      showStorageBtn.addEventListener('click', ()=>{
        try{
          storageOutput.style.display = storageOutput.style.display === 'none' ? 'block' : 'none'
          storageOutput.textContent = localStorage.getItem(storageKey) || '(no posts-state)'
        }catch(e){
          storageOutput.textContent = 'error reading storage'
        }
      })
    }

    // initial render
    renderAll()
  })
})();
