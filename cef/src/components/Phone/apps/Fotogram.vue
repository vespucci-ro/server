<template>
    <div class="w-full h-full flex flex-col bg-black text-white font-montserrat">
        <!-- Header -->
        <div class="px-4 pt-12 pb-3 flex items-center justify-between border-b border-white/10">
            <h1 class="text-lg font-semibold">FotoGram</h1>
            <div class="flex items-center gap-2">
                <button @click="openExplore" class="w-7 h-7 rounded-full text-xs bg-white/10 flex items-center justify-center">
                    <i class="fa-solid fa-compass"></i>
                </button>
                <button @click="openDm" class="w-7 h-7 rounded-full text-xs bg-white/10 flex items-center justify-center">
                    <i class="fa-regular fa-paper-plane"></i>
                </button>
                <button @click="openSearch" class="w-7 h-7 rounded-full text-xs bg-white/10 flex items-center justify-center">
                    <i class="fa-solid fa-magnifying-glass"></i>
                </button>
                <button @click="openCreate" class="w-7 h-7 rounded-full text-xs bg-white/10 flex items-center justify-center">
                    <i class="fa-solid fa-plus"></i>
                </button>
                <button @click="openProfile(myProfile)" class="w-7 h-7 rounded-full text-xs bg-white/10 flex items-center justify-center">
                    <i class="fa-solid fa-user"></i>
                </button>
            </div>
        </div>

        <!-- Stories -->
        <div class="px-4 py-3 border-b border-white/10">
            <div class="flex items-center gap-3 overflow-x-auto">
                <button @click="openStoryPicker" class="flex flex-col items-center gap-1">
                    <div class="w-14 h-14 rounded-full bg-gradient-to-br from-pink-500 to-purple-500 p-0.5">
                        <div class="w-full h-full rounded-full bg-black flex items-center justify-center">
                            <i class="fa-solid fa-plus text-xs"></i>
                        </div>
                    </div>
                    <span class="text-[10px] text-white/70">Your story</span>
                </button>
                <button
                    v-for="story in stories"
                    :key="story.id"
                    class="flex flex-col items-center gap-1"
                    @click="openStory(story)"
                >
                    <div class="w-14 h-14 rounded-full bg-gradient-to-br from-pink-500 to-purple-500 p-0.5">
                        <div class="w-full h-full rounded-full bg-black overflow-hidden">
                            <img v-if="story.author.avatarUrl" :src="story.author.avatarUrl" class="w-full h-full object-cover" />
                            <div v-else class="w-full h-full flex items-center justify-center text-xs">{{ story.author.displayName?.[0] || '?' }}</div>
                        </div>
                    </div>
                    <span class="text-[10px] text-white/70 truncate max-w-[60px]">{{ story.author.displayName }}</span>
                </button>
            </div>
        </div>

        <!-- Feed -->
        <div class="flex-1 overflow-y-auto">
            <div v-for="post in feed" :key="post.id" class="border-b border-white/10">
                <!-- Post Header -->
                <div class="px-4 py-3 flex items-center gap-3">
                    <button @click="openProfileById(post.ownerId)" class="w-7 h-7 rounded-full text-xs overflow-hidden bg-white/10">
                        <img v-if="post.author.avatarUrl" :src="post.author.avatarUrl" class="w-full h-full object-cover" />
                        <div v-else class="w-full h-full flex items-center justify-center text-xs">{{ post.author.displayName?.[0] || '?' }}</div>
                    </button>
                    <div class="flex-1">
                        <div class="flex items-center gap-1">
                            <p class="text-sm font-semibold">{{ post.author.displayName }}</p>
                            <i v-if="post.author.verified" class="fa-solid fa-circle-check text-blue-400 text-[10px]"></i>
                        </div>
                        <p class="text-[10px] text-white/50">{{ formatDate(post.createdAt) }}</p>
                    </div>
                </div>

                <!-- Media Carousel -->
                <div class="relative bg-black">
                    <img
                        v-if="post.mediaUrls.length"
                        :src="post.mediaUrls[getMediaIndex(post.id)]"
                        class="w-full h-72 object-cover"
                    />
                    <button
                        v-if="post.mediaUrls.length > 1"
                        class="absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 w-7 h-7 rounded-full"
                        @click="prevMedia(post.id, post.mediaUrls.length)"
                    >
                        <i class="fa-solid fa-chevron-left text-xs"></i>
                    </button>
                    <button
                        v-if="post.mediaUrls.length > 1"
                        class="absolute right-2 top-1/2 -translate-y-1/2 bg-black/50 w-7 h-7 rounded-full"
                        @click="nextMedia(post.id, post.mediaUrls.length)"
                    >
                        <i class="fa-solid fa-chevron-right text-xs"></i>
                    </button>
                </div>

                <!-- Actions -->
                <div class="px-4 py-2 flex items-center gap-4">
                    <button @click="toggleLike(post)" class="text-lg">
                        <i :class="post.liked ? 'fa-solid fa-heart text-red-500' : 'fa-regular fa-heart'" />
                    </button>
                    <button @click="openComments(post)" class="text-lg">
                        <i class="fa-regular fa-comment"></i>
                    </button>
                </div>
                <div class="px-4 pb-3 text-sm" @click="onCaptionClick">
                    <p class="text-white/80 text-xs">{{ post.likeCount }} likes · {{ post.commentCount }} comments</p>
                    <p class="mt-1 text-sm"><span class="font-semibold">{{ post.author.displayName }}</span> <span v-html="formatCaption(post.caption)"></span></p>
                </div>
            </div>
        </div>

        <!-- Create Post Modal -->
        <transition
            enter-active-class="transition-all duration-300 ease-out"
            enter-from-class="opacity-0 translate-y-4"
            enter-to-class="opacity-100 translate-y-0"
            leave-active-class="transition-all duration-200 ease-in"
            leave-from-class="opacity-100 translate-y-0"
            leave-to-class="opacity-0 translate-y-4"
        >
            <div v-if="showCreate" class="absolute inset-0 bg-black flex flex-col">
            <div class="px-4 pt-12 pb-3 flex items-center justify-between">
                <button @click="closeCreate" class="text-white/80">Cancel</button>
                <p class="font-semibold">New Post</p>
                <button @click="submitPost" class="text-pink-400">Share</button>
            </div>
            <div class="px-4">
                <textarea v-model="caption" placeholder="Write a caption..." class="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-sm"></textarea>
            </div>
            <div class="px-4 pt-3 flex-1 overflow-y-auto">
                <div class="grid grid-cols-3 gap-2">
                    <button
                        v-for="media in gallery"
                        :key="media.mediaId"
                        @click="toggleMedia(media)"
                        class="relative aspect-square overflow-hidden rounded-lg"
                    >
                        <img :src="media.mediaUrl" class="w-full h-full object-cover" />
                        <div v-if="isSelected(media.mediaId)" class="absolute inset-0 bg-black/40 flex items-center justify-center">
                            <i class="fa-solid fa-check text-white"></i>
                        </div>
                    </button>
                </div>
            </div>
            </div>
        </transition>

        <!-- Edit Post Modal -->
        <transition
            enter-active-class="transition-all duration-300 ease-out"
            enter-from-class="opacity-0 translate-y-4"
            enter-to-class="opacity-100 translate-y-0"
            leave-active-class="transition-all duration-200 ease-in"
            leave-from-class="opacity-100 translate-y-0"
            leave-to-class="opacity-0 translate-y-4"
        >
            <div v-if="showEditPost" class="absolute inset-0 bg-black flex flex-col z-[9999]">
                <div class="px-4 pt-12 pb-3 flex items-center justify-between">
                    <button @click="closeEditPost" class="text-white/80">Cancel</button>
                    <p class="font-semibold">Edit Post</p>
                    <button @click="saveEditPost" class="text-pink-400">Save</button>
                </div>
                <div class="px-4">
                    <textarea v-model="editPostCaption" placeholder="Edit caption..." class="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-sm"></textarea>
                </div>
            </div>
        </transition>

        <!-- Profile -->
        <transition
            enter-active-class="transition-all duration-300 ease-out"
            enter-from-class="opacity-0 translate-x-full"
            enter-to-class="opacity-100 translate-x-0"
            leave-active-class="transition-all duration-200 ease-in"
            leave-from-class="opacity-100 translate-x-0"
            leave-to-class="opacity-0 translate-x-full"
        >
            <div v-if="profileView" class="absolute inset-0 bg-black flex flex-col">
            <div class="px-4 pt-12 pb-3 flex items-center justify-between border-b border-white/10">
                <button @click="closeProfile" class="text-white/80"><i class="fa-solid fa-chevron-left"></i></button>
                <p class="font-semibold">{{ profileView.displayName }}</p>
                <button v-if="profileView.ownerId === myProfile.ownerId" @click="toggleEdit" class="text-white/70 text-xs">Edit</button>
                <div v-else class="w-6"></div>
            </div>
            <div class="px-4 py-4 flex items-center gap-4">
                <button @click="profileView.ownerId === myProfile.ownerId ? openAvatarPicker() : null" class="w-16 h-16 rounded-full overflow-hidden bg-white/10">
                    <img v-if="profileView.avatarUrl" :src="profileView.avatarUrl" class="w-full h-full object-cover" />
                    <div v-else class="w-full h-full flex items-center justify-center">{{ profileView.displayName?.[0] || '?' }}</div>
                </button>
                <div>
                    <div class="flex items-center gap-1">
                        <p class="text-sm font-semibold">{{ profileView.displayName }}</p>
                        <i v-if="profileView.verified" class="fa-solid fa-circle-check text-blue-400 text-[10px]"></i>
                    </div>
                    <p v-if="profileView.username" class="text-[10px] text-white/60">@{{ profileView.username }}</p>
                    <p class="text-xs text-white/60">{{ profileView.bio || 'No bio yet' }}</p>
                    <div class="flex items-center gap-3 text-[10px] text-white/50 mt-1">
                        <span>{{ profileView.followers || 0 }} followers</span>
                        <span>{{ profileView.following || 0 }} following</span>
                    </div>
                </div>
            </div>
            <div v-if="profileView.ownerId !== myProfile.ownerId" class="px-4 pb-2 flex items-center gap-2">
                <button
                    @click="toggleFollow(profileView.ownerId)"
                    class="flex-1 rounded-xl py-2 text-sm"
                    :class="profileView.isFollowing ? 'bg-white/10' : 'bg-pink-500/80'"
                >
                    {{ profileView.isFollowing ? 'Following' : 'Follow' }}
                </button>
                <button @click="openDmWith(profileView.ownerId)" class="px-4 py-2 rounded-xl bg-white/10 text-sm">Message</button>
            </div>
            <div v-if="editing" class="px-4 pb-2">
                <input
                    v-model="editDisplayName"
                    class="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm mb-2"
                    placeholder="Nickname"
                />
                <input
                    v-model="editUsername"
                    class="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm mb-2"
                    placeholder="Username"
                />
                <textarea v-model="editBio" class="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-sm" placeholder="Bio"></textarea>
                <div class="mt-2 flex items-center justify-between bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm">
                    <span>Mute DMs</span>
                    <input type="checkbox" v-model="editMuteDms" />
                </div>
                <p v-if="accountError" class="mt-2 text-xs text-red-400">{{ accountError }}</p>
                <button @click="saveProfile" class="mt-2 w-full bg-white/10 rounded-xl py-2 text-sm">Save</button>
            </div>
            <div class="px-4 py-2 grid grid-cols-3 gap-2 overflow-y-auto">
                <button
                    v-for="post in profileView.posts"
                    :key="post.id"
                    class="aspect-square overflow-hidden rounded-lg bg-white/5"
                    @click="openPostFromProfile(post.id)"
                >
                    <img :src="post.mediaUrls[0]" class="w-full h-full object-cover" />
                </button>
            </div>
            </div>
        </transition>

        <!-- Search Overlay -->
        <transition
            enter-active-class="transition-all duration-300 ease-out"
            enter-from-class="opacity-0"
            enter-to-class="opacity-100"
            leave-active-class="transition-all duration-200 ease-in"
            leave-from-class="opacity-100"
            leave-to-class="opacity-0"
        >
            <div v-if="showSearch" class="absolute inset-0 bg-black flex flex-col">
            <div class="px-4 pt-12 pb-3 flex items-center justify-between">
                <button @click="closeSearch" class="text-white/80"><i class="fa-solid fa-chevron-left"></i></button>
                <p class="font-semibold">Search</p>
                <div class="w-6"></div>
            </div>
            <div class="px-4">
                <input
                    v-model="searchQuery"
                    @input="searchProfiles"
                    placeholder="Search people"
                    class="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm"
                />
            </div>
            <div class="px-4 pt-3 flex-1 overflow-y-auto">
                <button
                    v-for="person in searchResults"
                    :key="person.ownerId"
                    class="w-full flex items-center gap-3 py-2 border-b border-white/5"
                    @click="openProfileById(person.ownerId)"
                >
                    <div class="w-10 h-10 rounded-full overflow-hidden bg-white/10">
                        <img v-if="person.avatarUrl" :src="person.avatarUrl" class="w-full h-full object-cover" />
                        <div v-else class="w-full h-full flex items-center justify-center text-xs">{{ person.displayName?.[0] || '?' }}</div>
                    </div>
                    <div class="flex-1 text-left">
                        <div class="flex items-center gap-1">
                            <p class="text-sm font-semibold">{{ person.displayName }}</p>
                            <i v-if="person.verified" class="fa-solid fa-circle-check text-blue-400 text-[10px]"></i>
                        </div>
                        <p v-if="person.username" class="text-[10px] text-white/60">@{{ person.username }}</p>
                        <p class="text-xs text-white/50">{{ person.bio }}</p>
                    </div>
                    <button
                        class="text-xs px-3 py-1 rounded-full"
                        :class="person.isFollowing ? 'bg-white/10' : 'bg-pink-500/80'"
                        @click.stop="toggleFollow(person.ownerId)"
                    >
                        {{ person.isFollowing ? 'Following' : 'Follow' }}
                    </button>
                </button>
            </div>
            </div>
        </transition>

        <!-- Explore -->
        <transition
            enter-active-class="transition-all duration-300 ease-out"
            enter-from-class="opacity-0"
            enter-to-class="opacity-100"
            leave-active-class="transition-all duration-200 ease-in"
            leave-from-class="opacity-100"
            leave-to-class="opacity-0"
        >
            <div v-if="showExplore" class="absolute inset-0 bg-black flex flex-col">
                <div class="px-4 pt-12 pb-3 flex items-center justify-between">
                    <button @click="closeExplore" class="text-white/80"><i class="fa-solid fa-chevron-left"></i></button>
                    <p class="font-semibold">Explore</p>
                    <div class="w-6"></div>
                </div>
                <div class="px-4 flex-1 overflow-y-auto">
                    <div class="grid grid-cols-3 gap-2">
                        <button
                            v-for="post in explorePosts"
                            :key="post.id"
                            class="aspect-square overflow-hidden rounded-lg bg-white/5"
                            @click="openPostFromProfile(post.id)"
                        >
                            <img :src="post.mediaUrls[0]" class="w-full h-full object-cover" />
                        </button>
                    </div>
                </div>
            </div>
        </transition>

        <!-- Post Viewer -->
        <transition
            enter-active-class="transition-all duration-300 ease-out"
            enter-from-class="opacity-0 translate-y-4"
            enter-to-class="opacity-100 translate-y-0"
            leave-active-class="transition-all duration-200 ease-in"
            leave-from-class="opacity-100 translate-y-0"
            leave-to-class="opacity-0 translate-y-4"
        >
            <div v-if="postViewer" class="absolute inset-0 bg-black flex flex-col">
            <div class="px-4 pt-12 pb-3 flex items-center justify-between">
                <button @click="closePostViewer" class="text-white/80"><i class="fa-solid fa-chevron-left"></i></button>
                <p class="font-semibold">Post</p>
                <div v-if="postViewer && postViewer.ownerId === myProfile.ownerId" class="flex items-center gap-2">
                    <button @click="openEditFromViewer" class="text-[10px] text-white/70">Edit</button>
                    <button @click="deletePost(postViewer.id)" class="text-[10px] text-red-400">Delete</button>
                </div>
                <div v-else class="w-6"></div>
            </div>
            <div class="px-4 py-2 flex items-center gap-3">
                <div class="w-7 h-7 rounded-full text-xs overflow-hidden bg-white/10">
                    <img v-if="postViewer.author.avatarUrl" :src="postViewer.author.avatarUrl" class="w-full h-full object-cover" />
                    <div v-else class="w-full h-full flex items-center justify-center text-xs">{{ postViewer.author.displayName?.[0] || '?' }}</div>
                </div>
                <div>
                    <div class="flex items-center gap-1">
                        <p class="text-sm font-semibold">{{ postViewer.author.displayName }}</p>
                        <i v-if="postViewer.author.verified" class="fa-solid fa-circle-check text-blue-400 text-[10px]"></i>
                    </div>
                    <p class="text-[10px] text-white/50">{{ formatDate(postViewer.createdAt) }}</p>
                </div>
            </div>
            <div class="relative bg-black">
                <img
                    v-if="postViewer.mediaUrls.length"
                    :src="postViewer.mediaUrls[getMediaIndex(postViewer.id)]"
                    class="w-full h-72 object-cover"
                />
                <button
                    v-if="postViewer.mediaUrls.length > 1"
                    class="absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 w-7 h-7 rounded-full"
                    @click="prevMedia(postViewer.id, postViewer.mediaUrls.length)"
                >
                    <i class="fa-solid fa-chevron-left text-xs"></i>
                </button>
                <button
                    v-if="postViewer.mediaUrls.length > 1"
                    class="absolute right-2 top-1/2 -translate-y-1/2 bg-black/50 w-7 h-7 rounded-full"
                    @click="nextMedia(postViewer.id, postViewer.mediaUrls.length)"
                >
                    <i class="fa-solid fa-chevron-right text-xs"></i>
                </button>
            </div>
            <div class="px-4 py-2" @click="onCaptionClick">
                <button @click="toggleLike(postViewer)" class="text-lg">
                    <i :class="postViewer.liked ? 'fa-solid fa-heart text-red-500' : 'fa-regular fa-heart'" />
                </button>
                <p class="text-white/80 text-xs mt-2">{{ postViewer.likeCount }} likes · {{ postViewer.commentCount }} comments</p>
                <p class="mt-1 text-sm"><span class="font-semibold">{{ postViewer.author.displayName }}</span> <span v-html="formatCaption(postViewer.caption)"></span></p>
            </div>
            </div>
        </transition>

        <!-- Comments Drawer -->
        <transition
            enter-active-class="transition-all duration-300 ease-out"
            enter-from-class="opacity-0 translate-y-full"
            enter-to-class="opacity-100 translate-y-0"
            leave-active-class="transition-all duration-200 ease-in"
            leave-from-class="opacity-100 translate-y-0"
            leave-to-class="opacity-0 translate-y-full"
        >
            <div v-if="commentsPost" class="absolute inset-0 bg-black flex flex-col">
            <div class="px-4 pt-12 pb-3 flex items-center justify-between">
                <button @click="closeComments" class="text-white/80"><i class="fa-solid fa-chevron-left"></i></button>
                <p class="font-semibold">Comments</p>
                <div class="w-6"></div>
            </div>
            <div class="flex-1 overflow-y-auto px-4">
                <div v-for="comment in comments" :key="comment.id" class="py-2 border-b border-white/5">
                    <p class="text-xs text-white/70">{{ comment.ownerName || 'User' }}</p>
                    <p class="text-sm">{{ comment.text }}</p>
                </div>
            </div>
            <div class="px-4 pb-4">
                <input v-model="commentInput" class="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm" placeholder="Add a comment" />
                <button @click="submitComment" class="mt-2 w-full bg-white/10 rounded-xl py-2 text-sm">Post</button>
            </div>
            </div>
        </transition>

        <!-- Story Viewer -->
        <transition
            enter-active-class="transition-all duration-300 ease-out"
            enter-from-class="opacity-0 scale-95"
            enter-to-class="opacity-100 scale-100"
            leave-active-class="transition-all duration-200 ease-in"
            leave-from-class="opacity-100 scale-100"
            leave-to-class="opacity-0 scale-95"
        >
            <div v-if="activeStory" class="absolute inset-0 bg-black flex items-center justify-center">
                <div class="absolute top-10 left-0 right-0 px-4 z-10">
                    <div class="h-1 w-full bg-white/20 rounded-full overflow-hidden">
                        <div :key="storyProgressKey" class="h-full bg-white/80 rounded-full story-progress"></div>
                    </div>
                    <div class="mt-3 flex items-center gap-3">
                        <div class="w-7 h-7 rounded-full text-xs overflow-hidden bg-white/10">
                            <img v-if="activeStory.author?.avatarUrl" :src="activeStory.author.avatarUrl" class="w-full h-full object-cover" />
                            <div v-else class="w-full h-full flex items-center justify-center text-[10px]">{{ activeStory.author?.displayName?.[0] || '?' }}</div>
                        </div>
                        <div class="flex-1">
                            <div class="flex items-center gap-1">
                                <p class="text-xs font-semibold">{{ activeStory.author?.displayName || 'User' }}</p>
                                <i v-if="activeStory.author?.verified" class="fa-solid fa-circle-check text-blue-400 text-[10px]"></i>
                            </div>
                            <p class="text-[10px] text-white/60">{{ timeAgo(activeStory.createdAt) }}</p>
                        </div>
                        <div class="flex items-center gap-2">
                            <button v-if="activeStory.ownerId === myProfile.ownerId" @click="openStoryViewers" class="text-[10px] text-white/70">Viewers ({{ storyViewers.length }})</button>
                            <button v-if="activeStory.ownerId === myProfile.ownerId" @click="deleteStory(activeStory.id)" class="text-[10px] text-red-400">Delete</button>
                            <button @click="closeStory" class="text-white/80">
                                <i class="fa-solid fa-xmark"></i>
                            </button>
                        </div>
                    </div>
                </div>
                <div class="w-full h-full flex items-center justify-center">
                    <div class="w-full h-full max-h-full max-w-full aspect-[9/16] relative">
                        <img :src="activeStory.mediaUrl" class="w-full h-full object-cover" />
                        <div v-if="activeStory.text" class="absolute inset-x-6 bottom-24 text-center">
                            <div class="inline-block px-4 py-2 rounded-2xl bg-black/50 text-white text-sm backdrop-blur-sm">
                                {{ activeStory.text }}
                            </div>
                        </div>
                        <div v-if="activeStory.showClock || activeStory.location" class="absolute left-6 top-24 flex flex-col gap-2">
                            <div v-if="activeStory.showClock" class="px-3 py-1 rounded-full bg-black/50 text-[10px] text-white">
                                {{ storyClock }}
                            </div>
                            <div v-if="activeStory.location" class="px-3 py-1 rounded-full bg-black/50 text-[10px] text-white">
                                {{ activeStory.location }}
                            </div>
                        </div>
                    </div>
                </div>
                <div v-if="activeStory.ownerId !== myProfile.ownerId" class="absolute bottom-8 left-0 right-0 px-4">
                    <div class="flex items-center gap-2 mb-3">
                        <button @click="reactStory('❤️')" class="px-3 py-1 rounded-full bg-white/10">❤️</button>
                        <button @click="reactStory('😂')" class="px-3 py-1 rounded-full bg-white/10">😂</button>
                        <button @click="reactStory('😮')" class="px-3 py-1 rounded-full bg-white/10">😮</button>
                        <button @click="reactStory('🔥')" class="px-3 py-1 rounded-full bg-white/10">🔥</button>
                    </div>
                    <div class="flex items-center gap-2">
                        <input v-model="storyReplyInput" class="flex-1 bg-white/10 border border-white/10 rounded-xl px-3 py-2 text-sm" placeholder="Reply to story" />
                        <button @click="replyStory" class="bg-pink-500/80 px-3 py-2 rounded-xl text-sm">Send</button>
                    </div>
                </div>
            </div>
        </transition>

        <!-- Story Viewers -->
        <transition
            enter-active-class="transition-all duration-300 ease-out"
            enter-from-class="opacity-0 translate-y-4"
            enter-to-class="opacity-100 translate-y-0"
            leave-active-class="transition-all duration-200 ease-in"
            leave-from-class="opacity-100 translate-y-0"
            leave-to-class="opacity-0 translate-y-4"
        >
            <div v-if="showStoryViewers" class="absolute inset-0 bg-black  flex flex-col">
                <div class="px-4 pt-32 pb-3 flex items-center justify-between">
                    <button @click="closeStoryViewers" class="text-white/80"><i class="fa-solid fa-chevron-left"></i></button>
                    <p class="font-semibold">Story Viewers</p>
                    <div class="w-6"></div>
                </div>
                <div class="px-4 flex-1 overflow-y-auto">
                    <button v-for="viewer in storyViewers" :key="viewer.ownerId" class="w-full flex items-center gap-3 py-2 border-b border-white/5">
                        <div class="w-10 h-10 rounded-full overflow-hidden bg-white/10">
                            <img v-if="viewer.avatarUrl" :src="viewer.avatarUrl" class="w-full h-full object-cover" />
                            <div v-else class="w-full h-full flex items-center justify-center text-xs">{{ viewer.displayName?.[0] || '?' }}</div>
                        </div>
                        <div class="flex-1 text-left">
                            <div class="flex items-center gap-1">
                                <p class="text-sm font-semibold">{{ viewer.displayName }}</p>
                                <i v-if="viewer.verified" class="fa-solid fa-circle-check text-blue-400 text-[10px]"></i>
                            </div>
                            <p class="text-[10px] text-white/50">@{{ viewer.username }}</p>
                        </div>
                        <p class="text-[10px] text-white/40">{{ timeAgo(viewer.viewedAt) }}</p>
                    </button>
                    <p v-if="!storyViewers.length" class="py-6 text-center text-xs text-white/50">No viewers yet</p>
                </div>
            </div>
        </transition>

        <!-- Avatar Picker -->
        <transition
            enter-active-class="transition-all duration-300 ease-out"
            enter-from-class="opacity-0 translate-y-4"
            enter-to-class="opacity-100 translate-y-0"
            leave-active-class="transition-all duration-200 ease-in"
            leave-from-class="opacity-100 translate-y-0"
            leave-to-class="opacity-0 translate-y-4"
        >
            <div v-if="showAvatarPicker" class="absolute inset-0 bg-black flex flex-col">
            <div class="px-4 pt-12 pb-3 flex items-center justify-between">
                <button @click="closeAvatarPicker" class="text-white/80">Cancel</button>
                <p class="font-semibold">Profile Picture</p>
                <div class="w-6"></div>
            </div>
            <div class="px-4 pt-3 flex-1 overflow-y-auto">
                <div class="grid grid-cols-3 gap-2">
                    <button
                        v-for="media in galleryPhotos"
                        :key="media.mediaId"
                        @click="selectAvatar(media)"
                        class="relative aspect-square overflow-hidden rounded-lg"
                    >
                        <img :src="media.mediaUrl" class="w-full h-full object-cover" />
                    </button>
                </div>
            </div>
            </div>
        </transition>

        <!-- Story Picker -->
        <transition
            enter-active-class="transition-all duration-300 ease-out"
            enter-from-class="opacity-0 translate-y-4"
            enter-to-class="opacity-100 translate-y-0"
            leave-active-class="transition-all duration-200 ease-in"
            leave-from-class="opacity-100 translate-y-0"
            leave-to-class="opacity-0 translate-y-4"
        >
            <div v-if="showStoryPicker" class="absolute inset-0 bg-black flex flex-col">
            <div class="px-4 pt-12 pb-3 flex items-center justify-between">
                <button @click="closeStoryPicker" class="text-white/80">Cancel</button>
                <p class="font-semibold">New Story</p>
                <div class="w-6"></div>
            </div>
            <div class="px-4 pt-3 flex-1 overflow-y-auto">
                <div class="grid grid-cols-3 gap-2">
                    <button
                        v-for="media in galleryPhotos"
                        :key="media.mediaId"
                        @click="selectStory(media)"
                        class="relative aspect-square overflow-hidden rounded-lg"
                    >
                        <img :src="media.mediaUrl" class="w-full h-full object-cover" />
                    </button>
                </div>
            </div>
            </div>
        </transition>

        <!-- Story Editor -->
        <transition
            enter-active-class="transition-all duration-300 ease-out"
            enter-from-class="opacity-0 translate-y-4"
            enter-to-class="opacity-100 translate-y-0"
            leave-active-class="transition-all duration-200 ease-in"
            leave-from-class="opacity-100 translate-y-0"
            leave-to-class="opacity-0 translate-y-4"
        >
            <div v-if="showStoryEditor" class="absolute inset-0 bg-black flex flex-col">
                <div class="px-4 pt-12 pb-3 flex items-center justify-between">
                    <button @click="closeStoryEditor" class="text-white/80">Cancel</button>
                    <p class="font-semibold">Edit Story</p>
                    <button @click="submitStory" class="text-pink-400">Share</button>
                </div>
                <div class="px-4 flex-1 overflow-y-auto">
                    <div class="w-full aspect-[9/16] rounded-2xl overflow-hidden bg-black relative">
                        <img :src="storyDraftMedia?.mediaUrl" class="w-full h-full object-cover" />
                        <div v-if="storyText" class="absolute inset-x-6 bottom-20 text-center">
                            <div class="inline-block px-4 py-2 rounded-2xl bg-black/50 text-white text-sm">
                                {{ storyText }}
                            </div>
                        </div>
                        <div class="absolute left-4 top-4 flex flex-col gap-2">
                            <div v-if="storyShowClock" class="px-3 py-1 rounded-full bg-black/50 text-[10px] text-white">{{ storyClock }}</div>
                            <div v-if="storyShowLocation && storyLocation" class="px-3 py-1 rounded-full bg-black/50 text-[10px] text-white">{{ storyLocation }}</div>
                        </div>
                    </div>
                    <div class="mt-4 space-y-3">
                        <input v-model="storyText" placeholder="Add text" class="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm" />
                        <div class="flex items-center justify-between bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm">
                            <span>Clock widget</span>
                            <input type="checkbox" v-model="storyShowClock" />
                        </div>
                        <div class="flex items-center justify-between bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm">
                            <span>Location widget</span>
                            <input type="checkbox" v-model="storyShowLocation" />
                        </div>
                        <button @click="fetchStoryLocation" class="w-full bg-white/10 rounded-xl py-2 text-sm">Use current location</button>
                    </div>
                </div>
            </div>
        </transition>

        <!-- DMs -->
        <transition
            enter-active-class="transition-all duration-300 ease-out"
            enter-from-class="opacity-0 translate-x-full"
            enter-to-class="opacity-100 translate-x-0"
            leave-active-class="transition-all duration-200 ease-in"
            leave-from-class="opacity-100 translate-x-0"
            leave-to-class="opacity-0 translate-x-full"
        >
            <div v-if="showDm" class="absolute inset-0 bg-black flex flex-col min-h-0">
                <div class="px-4 pt-12 pb-3 flex items-center justify-between border-b border-white/10">
                    <button @click="closeDm" class="text-white/80"><i class="fa-solid fa-chevron-left"></i></button>
                    <p class="font-semibold">Direct Messages</p>
                    <div class="w-6"></div>
                </div>
                <div v-if="!activeDmThread" class="flex-1 overflow-y-auto">
                    <button
                        v-for="thread in dmThreads"
                        :key="thread.threadId"
                        class="w-full px-4 py-3 flex items-center gap-3 border-b border-white/5"
                        @click="openDmThread(thread)"
                    >
                        <div class="w-10 h-10 rounded-full overflow-hidden bg-white/10">
                            <img v-if="thread.avatarUrl" :src="thread.avatarUrl" class="w-full h-full object-cover" />
                            <div v-else class="w-full h-full flex items-center justify-center text-xs">{{ thread.displayName?.[0] || '?' }}</div>
                        </div>
                        <div class="flex-1 text-left">
                            <p class="text-sm font-semibold">{{ thread.displayName }}</p>
                            <p class="text-[10px] text-white/50">{{ thread.lastMessage }}</p>
                        </div>
                        <p class="text-[10px] text-white/40">{{ timeAgo(thread.lastMessageAt) }}</p>
                    </button>
                    <p v-if="!dmThreads.length" class="px-4 py-6 text-center text-xs text-white/50">No messages yet</p>
                </div>
                <div v-else class="flex-1 min-h-0 flex flex-col">
                    <div class="px-4 py-2 border-b border-white/10 flex items-center gap-2">
                        <button @click="closeDmThread" class="text-white/80"><i class="fa-solid fa-chevron-left"></i></button>
                        <p class="text-sm font-semibold">{{ activeDmThread.displayName }}</p>
                    </div>
                    <div ref="dmScrollRef" class="flex-1 min-h-0 overflow-y-auto px-4 py-3 space-y-2">
                        <div
                            v-for="msg in dmMessages"
                            :key="msg.id"
                            class="flex"
                            :class="msg.senderId === myProfile.ownerId ? 'justify-end' : 'justify-start'"
                        >
                            <div class="max-w-[80%] rounded-2xl text-sm overflow-hidden"
                                :class="msg.senderId === myProfile.ownerId ? 'bg-pink-500/80 text-white' : 'bg-white/10 text-white'"
                            >
                                <button
                                    v-if="msg.meta?.storyMediaUrl"
                                    class="w-full text-left"
                                    @click="openStoryFromDm(msg.meta)"
                                >
                                    <div class="w-full aspect-[9/16] bg-black">
                                        <img :src="msg.meta.storyMediaUrl" class="w-full h-full object-cover" />
                                    </div>
                                    <div class="px-3 py-2 text-[11px] text-white/80">Story reply</div>
                                </button>
                                <div class="px-3 py-2">
                                    {{ msg.text }}
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="px-4 pb-4 pt-2 shrink-0">
                        <div class="flex items-center gap-2">
                            <input v-model="dmInput" class="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm" placeholder="Message" />
                            <button @click="sendDm" class="bg-pink-500/80 px-4 py-2 rounded-xl text-sm">Send</button>
                        </div>
                    </div>
                </div>
            </div>
        </transition>

        <!-- Account Creation -->
        <transition
            enter-active-class="transition-all duration-300 ease-out"
            enter-from-class="opacity-0 translate-y-4"
            enter-to-class="opacity-100 translate-y-0"
            leave-active-class="transition-all duration-200 ease-in"
            leave-from-class="opacity-100 translate-y-0"
            leave-to-class="opacity-0 translate-y-4"
        >
            <div v-if="showAccountCreate" class="absolute inset-0 bg-black flex flex-col">
            <div class="px-4 pt-12 pb-3 flex items-center justify-between">
                <div class="w-6"></div>
                <p class="font-semibold">Create FotoGram</p>
                <div class="w-6"></div>
            </div>
            <div class="px-6 pt-4 flex-1 overflow-y-auto">
                <div class="flex flex-col items-center gap-3">
                    <button @click="openAccountAvatarPicker" class="w-20 h-20 rounded-full overflow-hidden bg-white/10 flex items-center justify-center">
                        <img v-if="accountAvatar" :src="accountAvatar.mediaUrl" class="w-full h-full object-cover" />
                        <span v-else class="text-xs text-white/60">Add Photo</span>
                    </button>
                    <p class="text-xs text-white/50">Choose a profile photo (optional)</p>
                </div>
                <div class="mt-5 space-y-3">
                    <input
                        v-model="accountDisplayName"
                        placeholder="Display name"
                        class="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm"
                    />
                    <input
                        v-model="accountUsername"
                        placeholder="Username"
                        class="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm"
                    />
                </div>
                <p v-if="accountError" class="mt-3 text-xs text-red-400">{{ accountError }}</p>
                <button @click="createAccount" class="mt-6 w-full bg-pink-500/90 rounded-xl py-2 text-sm">Create Account</button>
                <p class="mt-4 text-[10px] text-white/50">No login is required. Your FotoGram account is created once.</p>
            </div>
            </div>
        </transition>

        <!-- Account Avatar Picker -->
        <transition
            enter-active-class="transition-all duration-300 ease-out"
            enter-from-class="opacity-0 translate-y-4"
            enter-to-class="opacity-100 translate-y-0"
            leave-active-class="transition-all duration-200 ease-in"
            leave-from-class="opacity-100 translate-y-0"
            leave-to-class="opacity-0 translate-y-4"
        >
            <div v-if="showAccountAvatarPicker" class="absolute inset-0 bg-black flex flex-col">
            <div class="px-4 pt-12 pb-3 flex items-center justify-between">
                <button @click="closeAccountAvatarPicker" class="text-white/80">Cancel</button>
                <p class="font-semibold">Profile Photo</p>
                <div class="w-6"></div>
            </div>
            <div class="px-4 pt-3 flex-1 overflow-y-auto">
                <div class="grid grid-cols-3 gap-2">
                    <button
                        v-for="media in galleryPhotos"
                        :key="media.mediaId"
                        @click="selectAccountAvatar(media)"
                        class="relative aspect-square overflow-hidden rounded-lg"
                    >
                        <img :src="media.mediaUrl" class="w-full h-full object-cover" />
                    </button>
                </div>
            </div>
            </div>
        </transition>
    </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, reactive, computed, watch, nextTick } from 'vue';
import { phoneData, spawnNotification } from '../composables/index.js';

const feed = ref([]);
const stories = ref([]);
const gallery = ref([]);
const profileRequestId = ref(null);
const myProfile = ref({ ownerId: null, displayName: '', bio: '', avatarUrl: null, posts: [] });
const profileView = ref(null);
const showSearch = ref(false);
const searchQuery = ref('');
const searchResults = ref([]);
const postViewer = ref(null);
const showExplore = ref(false);
const explorePosts = ref([]);

const accountReady = ref(false);
const showAccountCreate = ref(false);
const accountDisplayName = ref('');
const accountUsername = ref('');
const accountAvatar = ref(null);
const accountError = ref('');
const showAccountAvatarPicker = ref(false);

const showCreate = ref(false);
const caption = ref('');
const selectedMedia = ref([]);

const commentsPost = ref(null);
const comments = ref([]);
const commentInput = ref('');

const showAvatarPicker = ref(false);
const showStoryPicker = ref(false);
const activeStory = ref(null);
const showStoryEditor = ref(false);
const storyDraftMedia = ref(null);
const storyText = ref('');
const storyShowClock = ref(false);
const storyShowLocation = ref(false);
const storyLocation = ref('');
const storyReplyInput = ref('');
const storyViewers = ref([]);
const showStoryViewers = ref(false);

const editing = ref(false);
const editBio = ref('');
const editMuteDms = ref(false);
const editUsername = ref('');
const editDisplayName = ref('');

const mediaIndex = reactive({});
const storyProgressKey = ref(0);
const storyClock = ref('');

const showEditPost = ref(false);
const editPostId = ref(null);
const editPostCaption = ref('');

const showDm = ref(false);
const dmThreads = ref([]);
const activeDmThread = ref(null);
const dmMessages = ref([]);
const dmInput = ref('');
const dmRefreshTimer = ref(null);
const dmScrollRef = ref(null);

const galleryPhotos = computed(() => gallery.value.filter(item => item.mediaType === 'photo'));

const closeApp = () => {
    phoneData.value.currentApp = null;
};

const ensureAccountOrPrompt = () => {
    if (accountReady.value) return true;
    showAccountCreate.value = true;
    return false;
};

const openSearch = () => {
    showSearch.value = true;
    searchQuery.value = '';
    searchResults.value = [];
};

const closeSearch = () => {
    showSearch.value = false;
};

const openExplore = () => {
    showExplore.value = true;
    if (typeof mp !== 'undefined') mp.trigger('phone:fotogram:getExplore');
};

const closeExplore = () => {
    showExplore.value = false;
};

const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

const escapeHtml = (value) => {
    if (!value) return '';
    return value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
};

const formatCaption = (value) => {
    const safe = escapeHtml(value || '');
    return safe
        .replace(/@([a-z0-9._]{3,16})/gi, '<span class="mention" data-username="$1">@$1</span>')
        .replace(/(#[a-z0-9_]{2,30})/gi, '<span class="hashtag">$1</span>');
};

const onCaptionClick = (event) => {
    const target = event?.target;
    if (!target || !target.classList?.contains('mention')) return;
    const username = target.getAttribute('data-username');
    if (!username) return;
    if (typeof mp !== 'undefined') mp.trigger('phone:fotogram:getProfileByUsername', username);
};

const timeAgo = (dateStr) => {
    if (!dateStr) return '';
    const now = Date.now();
    const then = new Date(dateStr).getTime();
    const diff = Math.max(0, Math.floor((now - then) / 1000));
    if (diff < 60) return `${diff}s ago`;
    const minutes = Math.floor(diff / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
};

const updateStoryClock = () => {
    const now = new Date();
    storyClock.value = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
};

updateStoryClock();
setInterval(updateStoryClock, 30000);

const getMediaIndex = (postId) => mediaIndex[postId] || 0;
const nextMedia = (postId, total) => {
    mediaIndex[postId] = (getMediaIndex(postId) + 1) % total;
};
const prevMedia = (postId, total) => {
    mediaIndex[postId] = (getMediaIndex(postId) - 1 + total) % total;
};

const toggleLike = (post) => {
    if (!ensureAccountOrPrompt()) return;
    if (typeof mp !== 'undefined') mp.trigger('phone:fotogram:toggleLike', post.id);
};

const openComments = (post) => {
    if (!ensureAccountOrPrompt()) return;
    commentsPost.value = post;
    comments.value = [];
    if (typeof mp !== 'undefined') mp.trigger('phone:fotogram:getComments', post.id);
};

const openEditFromViewer = () => {
    if (!postViewer.value) return;
    openEditPost(postViewer.value);
};

const openEditPost = (post) => {
    if (!ensureAccountOrPrompt()) return;
    editPostId.value = post.id;
    editPostCaption.value = post.caption || '';
    showEditPost.value = true;
};

const closeEditPost = () => {
    showEditPost.value = false;
    editPostId.value = null;
    editPostCaption.value = '';
};

const saveEditPost = () => {
    if (!editPostId.value) return;
    if (typeof mp !== 'undefined') mp.trigger('phone:fotogram:editPost', editPostId.value, editPostCaption.value);
};

const deletePost = (postId) => {
    if (!ensureAccountOrPrompt()) return;
    if (typeof mp !== 'undefined') mp.trigger('phone:fotogram:deletePost', postId);
};

const closeComments = () => {
    commentsPost.value = null;
    commentInput.value = '';
};

const submitComment = () => {
    if (!commentInput.value.trim() || !commentsPost.value) return;
    if (!ensureAccountOrPrompt()) return;
    if (typeof mp !== 'undefined') mp.trigger('phone:fotogram:addComment', commentsPost.value.id, commentInput.value.trim());
};

const openCreate = () => {
    if (!ensureAccountOrPrompt()) return;
    showCreate.value = true;
    caption.value = '';
    selectedMedia.value = [];
    loadGallery();
};

const closeCreate = () => {
    showCreate.value = false;
};

const toggleMedia = (media) => {
    const exists = selectedMedia.value.find(m => m.mediaId === media.mediaId);
    if (exists) {
        selectedMedia.value = selectedMedia.value.filter(m => m.mediaId !== media.mediaId);
    } else {
        selectedMedia.value.push(media);
    }
};

const isSelected = (mediaId) => {
    return selectedMedia.value.some(m => m.mediaId === mediaId);
};

const submitPost = () => {
    if (!selectedMedia.value.length) return;
    if (!ensureAccountOrPrompt()) return;
    const payload = JSON.stringify({ caption: caption.value, media: selectedMedia.value });
    if (typeof mp !== 'undefined') mp.trigger('phone:fotogram:createPost', payload);
};

const openProfile = (profile) => {
    profileView.value = profile;
    editing.value = false;
    editBio.value = profile.bio || '';
};

const openProfileById = (ownerId) => {
    profileRequestId.value = ownerId;
    if (typeof mp !== 'undefined') mp.trigger('phone:fotogram:getProfile', ownerId);
};

const closeProfile = () => {
    profileView.value = null;
};

const toggleFollow = (ownerId) => {
    if (!ensureAccountOrPrompt()) return;
    if (typeof mp !== 'undefined') mp.trigger('phone:fotogram:toggleFollow', ownerId);
};

const toggleEdit = () => {
    editing.value = !editing.value;
    editBio.value = profileView.value?.bio || '';
    editMuteDms.value = !!profileView.value?.muteDms;
    editUsername.value = profileView.value?.username || '';
    editDisplayName.value = profileView.value?.displayName || '';
    accountError.value = '';
};

const saveProfile = () => {
    if (!ensureAccountOrPrompt()) return;
    accountError.value = '';
    const payload = JSON.stringify({
        displayName: editDisplayName.value,
        bio: editBio.value,
        muteDms: editMuteDms.value,
        username: editUsername.value,
    });
    if (typeof mp !== 'undefined') mp.trigger('phone:fotogram:updateProfile', payload);
};

const openPostFromProfile = (postId) => {
    if (typeof mp !== 'undefined') mp.trigger('phone:fotogram:getPost', postId);
};

const closePostViewer = () => {
    postViewer.value = null;
};

const openAvatarPicker = () => {
    if (!ensureAccountOrPrompt()) return;
    showAvatarPicker.value = true;
    loadGallery();
};

const closeAvatarPicker = () => {
    showAvatarPicker.value = false;
};

const selectAvatar = (media) => {
    if (!ensureAccountOrPrompt()) return;
    const payload = JSON.stringify({ avatar: media, bio: editBio.value });
    if (typeof mp !== 'undefined') mp.trigger('phone:fotogram:updateProfile', payload);
    showAvatarPicker.value = false;
};

const openStoryPicker = () => {
    if (!ensureAccountOrPrompt()) return;
    showStoryPicker.value = true;
    loadGallery();
};

const closeStoryPicker = () => {
    showStoryPicker.value = false;
};

const selectStory = (media) => {
    if (!ensureAccountOrPrompt()) return;
    storyDraftMedia.value = media;
    storyText.value = '';
    storyShowClock.value = false;
    storyShowLocation.value = false;
    storyLocation.value = '';
    showStoryEditor.value = true;
    showStoryPicker.value = false;
};

const closeStoryEditor = () => {
    showStoryEditor.value = false;
    storyDraftMedia.value = null;
    storyText.value = '';
    storyShowClock.value = false;
    storyShowLocation.value = false;
    storyLocation.value = '';
};

const fetchStoryLocation = () => {
    if (typeof mp !== 'undefined') mp.trigger('phone:fotogram:getLocation');
};

const submitStory = () => {
    if (!ensureAccountOrPrompt()) return;
    if (!storyDraftMedia.value) return;
    const payload = JSON.stringify({
        media: storyDraftMedia.value,
        text: storyText.value,
        showClock: !!storyShowClock.value,
        location: storyShowLocation.value ? storyLocation.value : '',
    });
    if (typeof mp !== 'undefined') mp.trigger('phone:fotogram:addStory', payload);
    closeStoryEditor();
};

const openStory = (story) => {
    activeStory.value = story;
    storyProgressKey.value += 1;
    storyReplyInput.value = '';
    if (typeof mp !== 'undefined') mp.trigger('phone:fotogram:viewStory', story.id);
    if (story.ownerId === myProfile.value.ownerId) {
        if (typeof mp !== 'undefined') mp.trigger('phone:fotogram:getStoryViewers', story.id);
    }
};

const closeStory = () => {
    activeStory.value = null;
    showStoryViewers.value = false;
};

const deleteStory = (storyId) => {
    if (!ensureAccountOrPrompt()) return;
    if (typeof mp !== 'undefined') mp.trigger('phone:fotogram:deleteStory', storyId);
};

const openStoryViewers = () => {
    showStoryViewers.value = true;
};

const closeStoryViewers = () => {
    showStoryViewers.value = false;
};

const reactStory = (emoji) => {
    if (!activeStory.value || activeStory.value.ownerId === myProfile.value.ownerId) return;
    if (typeof mp !== 'undefined') mp.trigger('phone:fotogram:reactStory', activeStory.value.id, emoji);
};

const replyStory = () => {
    if (!activeStory.value || activeStory.value.ownerId === myProfile.value.ownerId) return;
    const text = storyReplyInput.value.trim();
    if (!text) return;
    if (typeof mp !== 'undefined') mp.trigger('phone:fotogram:replyStory', activeStory.value.id, text);
    storyReplyInput.value = '';
};

const loadGallery = () => {
    if (typeof mp !== 'undefined') mp.trigger('phone:gallery:getPhotos');
};

const refresh = () => {
    if (typeof mp !== 'undefined') {
        mp.trigger('phone:fotogram:getFeed');
        mp.trigger('phone:fotogram:getStories');
        mp.trigger('phone:fotogram:getProfile');
    }
};

const applyProfileUpdateEverywhere = (profile) => {
    if (!profile?.ownerId) return;

    feed.value = feed.value.map(post => {
        if (post.ownerId !== profile.ownerId) return post;
        return {
            ...post,
            author: {
                ...post.author,
                displayName: profile.displayName,
                username: profile.username,
                avatarUrl: profile.avatarUrl,
                verified: !!profile.verified,
            },
        };
    });

    stories.value = stories.value.map(story => {
        if (story.ownerId !== profile.ownerId) return story;
        return {
            ...story,
            author: {
                ...story.author,
                displayName: profile.displayName,
                username: profile.username,
                avatarUrl: profile.avatarUrl,
                verified: !!profile.verified,
            },
        };
    });

    searchResults.value = searchResults.value.map(person => {
        if (person.ownerId !== profile.ownerId) return person;
        return {
            ...person,
            displayName: profile.displayName,
            username: profile.username,
            avatarUrl: profile.avatarUrl,
            verified: !!profile.verified,
            bio: profile.bio || person.bio,
        };
    });

    dmThreads.value = dmThreads.value.map(thread => {
        if (thread.ownerId !== profile.ownerId) return thread;
        return {
            ...thread,
            displayName: profile.displayName,
            avatarUrl: profile.avatarUrl,
            username: profile.username,
            verified: !!profile.verified,
        };
    });

    if (postViewer.value?.ownerId === profile.ownerId) {
        postViewer.value = {
            ...postViewer.value,
            author: {
                ...postViewer.value.author,
                displayName: profile.displayName,
                username: profile.username,
                avatarUrl: profile.avatarUrl,
                verified: !!profile.verified,
            },
        };
    }
};

const requestAccount = () => {
    if (typeof mp !== 'undefined') mp.trigger('phone:fotogram:getAccount');
};

const createAccount = () => {
    accountError.value = '';
    const payload = JSON.stringify({
        displayName: accountDisplayName.value,
        username: accountUsername.value,
        avatar: accountAvatar.value,
    });
    if (typeof mp !== 'undefined') mp.trigger('phone:fotogram:createAccount', payload);
};

const openAccountAvatarPicker = () => {
    showAccountAvatarPicker.value = true;
    loadGallery();
};

const closeAccountAvatarPicker = () => {
    showAccountAvatarPicker.value = false;
};

const selectAccountAvatar = (media) => {
    accountAvatar.value = media;
    showAccountAvatarPicker.value = false;
};

const searchProfiles = () => {
    if (typeof mp !== 'undefined') mp.trigger('phone:fotogram:searchProfiles', searchQuery.value);
};



const openDm = () => {
    if (!ensureAccountOrPrompt()) return;
    showDm.value = true;
    activeDmThread.value = null;
    dmMessages.value = [];
    dmInput.value = '';
    if (typeof mp !== 'undefined') mp.trigger('phone:fotogram:getDmThreads');
};

const closeDm = () => {
    showDm.value = false;
    activeDmThread.value = null;
    dmMessages.value = [];
    dmInput.value = '';
};

const openDmThread = (thread) => {
    activeDmThread.value = thread;
    dmMessages.value = [];
    if (typeof mp !== 'undefined') mp.trigger('phone:fotogram:getDmMessages', thread.threadId);
};

const openDmWith = (ownerId) => {
    if (!ensureAccountOrPrompt()) return;
    if (typeof mp !== 'undefined') mp.trigger('phone:fotogram:getDmThread', ownerId);
};

const closeDmThread = () => {
    activeDmThread.value = null;
    dmMessages.value = [];
    if (typeof mp !== 'undefined') mp.trigger('phone:fotogram:getDmThreads');
};

const sendDm = () => {
    if (!activeDmThread.value) return;
    const text = dmInput.value.trim();
    if (!text) return;
    if (typeof mp !== 'undefined') mp.trigger('phone:fotogram:sendDmMessage', activeDmThread.value.ownerId, text);
    dmInput.value = '';
};

const scrollDmToBottom = () => {
    nextTick(() => {
        const el = dmScrollRef.value;
        if (!el) return;
        el.scrollTop = el.scrollHeight;
    });
};

const openStoryFromDm = (meta) => {
    if (!meta || !meta.storyMediaUrl) return;
	showDm.value = false;
	activeDmThread.value = null;
    activeStory.value = {
        id: meta.storyId,
        ownerId: meta.storyOwnerId,
        mediaUrl: meta.storyMediaUrl,
        createdAt: meta.storyCreatedAt,
        author: meta.storyAuthor || { displayName: 'User', avatarUrl: null, verified: false },
        text: null,
        showClock: false,
        location: null,
    };
    storyProgressKey.value += 1;
    if (typeof mp !== 'undefined' && meta.storyId) mp.trigger('phone:fotogram:viewStory', meta.storyId);
};

const startDmRefresh = () => {
    if (dmRefreshTimer.value) clearInterval(dmRefreshTimer.value);
    dmRefreshTimer.value = setInterval(() => {
        if (!showDm.value) return;
        if (typeof mp !== 'undefined') mp.trigger('phone:fotogram:getDmThreads');
        if (activeDmThread.value) mp.trigger('phone:fotogram:getDmMessages', activeDmThread.value.threadId);
    }, 8000);
};

const stopDmRefresh = () => {
    if (dmRefreshTimer.value) {
        clearInterval(dmRefreshTimer.value);
        dmRefreshTimer.value = null;
    }
};

onMounted(() => {
    requestAccount();

    if (typeof mp !== 'undefined') {
        mp.events.add('phone:fotogram:account', (payload) => {
            const data = JSON.parse(payload || '{}');
            if (data.success && data.account) {
                accountReady.value = true;
                showAccountCreate.value = false;
                accountDisplayName.value = data.account.displayName || '';
                accountUsername.value = data.account.username || '';
                accountAvatar.value = data.account.avatarUrl ? { mediaUrl: data.account.avatarUrl, mediaId: data.account.avatarMediaId } : null;
                myProfile.value = { ...myProfile.value, ...data.account };
                refresh();
                return;
            }
            accountReady.value = false;
            showAccountCreate.value = !!data.requiresAccount;
        });

        mp.events.add('phone:fotogram:createAccountResult', (payload) => {
            const data = JSON.parse(payload || '{}');
            if (data.success && data.account) {
                accountReady.value = true;
                showAccountCreate.value = false;
                accountError.value = '';
                accountDisplayName.value = data.account.displayName || '';
                accountUsername.value = data.account.username || '';
                accountAvatar.value = data.account.avatarUrl ? { mediaUrl: data.account.avatarUrl, mediaId: data.account.avatarMediaId } : null;
                myProfile.value = { ...myProfile.value, ...data.account };
                refresh();
                return;
            }
            accountError.value = data.message || 'Failed to create account';
        });

        mp.events.add('phone:fotogram:feed', (payload) => {
            const data = JSON.parse(payload || '{}');
            feed.value = data.feed || [];
        });

        mp.events.add('phone:fotogram:stories', (payload) => {
            const data = JSON.parse(payload || '{}');
            stories.value = data.stories || [];
        });

        mp.events.add('phone:fotogram:createPostResult', (payload) => {
            const data = JSON.parse(payload || '{}');
            if (data.success) {
                showCreate.value = false;
                refresh();
            } else if (data.requiresAccount) {
                showAccountCreate.value = true;
            }
        });

        mp.events.add('phone:fotogram:likeResult', (payload) => {
            const data = JSON.parse(payload || '{}');
            if (data.requiresAccount) {
                showAccountCreate.value = true;
                return;
            }
            feed.value = feed.value.map(post => {
                if (post.id !== data.postId) return post;
                return { ...post, liked: data.liked, likeCount: data.likeCount };
            });
        });

        mp.events.add('phone:fotogram:commentResult', (payload) => {
            const data = JSON.parse(payload || '{}');
            if (!data.success) return;
            comments.value.push(data.comment);
            feed.value = feed.value.map(post => {
                if (post.id !== data.postId) return post;
                return { ...post, commentCount: (post.commentCount || 0) + 1 };
            });
            commentInput.value = '';
        });

        mp.events.add('phone:fotogram:comments', (payload) => {
            const data = JSON.parse(payload || '{}');
            comments.value = data.comments || [];
        });

        mp.events.add('phone:fotogram:profile', (payload) => {
            const data = JSON.parse(payload || '{}');
            if (data.requiresAccount) {
                showAccountCreate.value = true;
                return;
            }
            if (data.profile) {
                if (!myProfile.value.ownerId || data.profile.ownerId === myProfile.value.ownerId) {
                    myProfile.value = data.profile;
                }
                if (profileView.value && profileView.value.ownerId === data.profile.ownerId) {
                    profileView.value = { ...profileView.value, ...data.profile };
                }
                if (profileRequestId.value === data.profile.ownerId) {
                    openProfile(data.profile);
                    closeSearch();
                    profileRequestId.value = null;
                }
            }
        });

        mp.events.add('phone:fotogram:updateProfileResult', (payload) => {
            const data = JSON.parse(payload || '{}');
            if (data.profile) {
                myProfile.value = data.profile;
                if (profileView.value && profileView.value.ownerId === data.profile.ownerId) {
                    profileView.value = { ...profileView.value, ...data.profile };
                }
                applyProfileUpdateEverywhere(data.profile);
                accountUsername.value = data.profile.username || accountUsername.value;
                accountError.value = '';
                editing.value = false;
            } else if (data.requiresAccount) {
                showAccountCreate.value = true;
            } else if (data.message) {
                accountError.value = data.message;
            }
        });

        mp.events.add('phone:fotogram:followResult', (payload) => {
            const data = JSON.parse(payload || '{}');
            if (data.requiresAccount) {
                showAccountCreate.value = true;
                return;
            }
            if (!data.success) return;
            if (profileView.value && profileView.value.ownerId === data.ownerId) {
                profileView.value = {
                    ...profileView.value,
                    isFollowing: data.isFollowing,
                    followers: data.followers,
                    following: data.following,
                };
            }
            searchResults.value = searchResults.value.map(person => {
                if (person.ownerId !== data.ownerId) return person;
                return { ...person, isFollowing: data.isFollowing };
            });
        });

        mp.events.add('phone:fotogram:searchResults', (payload) => {
            const data = JSON.parse(payload || '{}');
            searchResults.value = data.results || [];
        });

        mp.events.add('phone:fotogram:editPostResult', (payload) => {
            const data = JSON.parse(payload || '{}');
            if (!data.success) return;
            feed.value = feed.value.map(post => post.id === data.postId ? { ...post, caption: data.caption } : post);
            if (postViewer.value && postViewer.value.id === data.postId) {
                postViewer.value = { ...postViewer.value, caption: data.caption };
            }
            if (profileView.value) {
                profileView.value.posts = profileView.value.posts.map(p => p.id === data.postId ? { ...p, caption: data.caption } : p);
            }
            closeEditPost();
        });

        mp.events.add('phone:fotogram:deletePostResult', (payload) => {
            const data = JSON.parse(payload || '{}');
            if (!data.success) return;
            feed.value = feed.value.filter(post => post.id !== data.postId);
            if (profileView.value) {
                profileView.value.posts = profileView.value.posts.filter(p => p.id !== data.postId);
            }
            if (postViewer.value && postViewer.value.id === data.postId) {
                postViewer.value = null;
            }
        });

        mp.events.add('phone:fotogram:post', (payload) => {
            const data = JSON.parse(payload || '{}');
            if (data.post) {
                postViewer.value = data.post;
            }
        });

        mp.events.add('phone:fotogram:addStoryResult', (payload) => {
            const data = JSON.parse(payload || '{}');
            if (data.success) refresh();
            else if (data.requiresAccount) showAccountCreate.value = true;
        });

        mp.events.add('phone:fotogram:storyViewers', (payload) => {
            const data = JSON.parse(payload || '{}');
            storyViewers.value = data.viewers || [];
        });

        mp.events.add('phone:fotogram:explore', (payload) => {
            const data = JSON.parse(payload || '{}');
            explorePosts.value = data.posts || [];
        });

        mp.events.add('phone:fotogram:deleteStoryResult', (payload) => {
            const data = JSON.parse(payload || '{}');
            if (!data.success) return;
            stories.value = stories.value.filter(s => s.id !== data.storyId);
            if (activeStory.value && activeStory.value.id === data.storyId) {
                activeStory.value = null;
            }
        });

        mp.events.add('phone:fotogram:location', (payload) => {
            const data = JSON.parse(payload || '{}');
            if (data.success) {
                storyLocation.value = data.location || '';
                storyShowLocation.value = true;
            }
        });

        mp.events.add('phone:fotogram:dmThreads', (payload) => {
            const data = JSON.parse(payload || '{}');
            dmThreads.value = data.threads || [];
        });

        mp.events.add('phone:fotogram:dmMessages', (payload) => {
            const data = JSON.parse(payload || '{}');
            if (data.threadId && activeDmThread.value && data.threadId === activeDmThread.value.threadId) {
                dmMessages.value = data.messages || [];
                scrollDmToBottom();
            }
        });

        mp.events.add('phone:fotogram:dmThread', (payload) => {
            const data = JSON.parse(payload || '{}');
            if (data.thread) {
                openDm();
                openDmThread(data.thread);
            }
        });

        mp.events.add('phone:fotogram:dmSendResult', (payload) => {
            const data = JSON.parse(payload || '{}');
            if (!data.success || !data.message) return;
            if (activeDmThread.value && data.message.threadId === activeDmThread.value.threadId) {
                dmMessages.value.push({
                    id: data.message.id || Date.now(),
                    threadId: data.message.threadId,
                    senderId: data.message.senderId,
                    text: data.message.text,
                    meta: data.message.meta || null,
                    createdAt: data.message.createdAt,
                });
                scrollDmToBottom();
            }
            if (typeof mp !== 'undefined') mp.trigger('phone:fotogram:getDmThreads');
        });

        mp.events.add('phone:fotogram:dmNew', (payload) => {
            const data = JSON.parse(payload || '{}');
            if (!data.message) return;
            if (activeDmThread.value && data.message.threadId === activeDmThread.value.threadId) {
                dmMessages.value.push({
                    id: data.message.id || Date.now(),
                    threadId: data.message.threadId,
                    senderId: data.message.senderId,
                    text: data.message.text,
                    meta: data.message.meta || null,
                    createdAt: data.message.createdAt,
                });
                scrollDmToBottom();
            }
            if (myProfile.value.muteDms !== true) {
                spawnNotification('fotogram', 'New message', data.message.text || 'New message');
            }
            if (typeof mp !== 'undefined') mp.trigger('phone:fotogram:getDmThreads');
        });

        mp.events.add('phone:gallery:photosReceived', (payload) => {
            const data = JSON.parse(payload || '{}');
            gallery.value = data.photos || [];
        });
    }
    startDmRefresh();
});

watch(
    () => dmMessages.value.length,
    () => {
        if (activeDmThread.value) scrollDmToBottom();
    }
);

watch(
    () => activeDmThread.value?.threadId,
    () => {
        if (activeDmThread.value) scrollDmToBottom();
    }
);

onUnmounted(() => {
    stopDmRefresh();
});
</script>

<style scoped>
.story-progress {
    width: 0%;
    animation: story-progress 6s linear forwards;
}

@keyframes story-progress {
    from {
        width: 0%;
    }
    to {
        width: 100%;
    }
}

.mention {
    color: #60a5fa;
    font-weight: 600;
    cursor: pointer;
}

.hashtag {
    color: #a78bfa;
    font-weight: 600;
}
</style>
