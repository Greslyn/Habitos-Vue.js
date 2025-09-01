const { createApp, ref, onMounted, onUnmounted, nextTick } = Vue;
const { createRouter, createWebHashHistory } = VueRouter;

const focusDirective = {
    mounted(el) {
        nextTick(() => {
            el.focus();
        });
    }
};

const HeaderSummary = {
    template: '#header-summary-template',
    props: ['totalHabits', 'completedHabits'],
    setup() {
        const currentTime = ref('');
        let timer;
        const updateTime = () => {
            const now = new Date();
            currentTime.value = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
        };
        onMounted(() => {
            updateTime();
            timer = setInterval(updateTime, 1000);
        });
        onUnmounted(() => clearInterval(timer));
        return { currentTime };
    }
};

const AddHabitForm = {
    template: '#add-habit-form-template',
    data() { return { newHabitText: '' }; },
    methods: {
        handleSubmit() {
            if (this.newHabitText.trim()) {
                this.$emit('addHabit', this.newHabitText.trim());
                this.newHabitText = '';
            }
        }
    }
};

const HabitList = {
    template: '#habit-list-template',
    props: ['habits'],
    emits: ['toggleCompleted', 'deleteHabit', 'updateHabit'],
    data() {
        return {
            menuOpenFor: null,
            editingId: null,
            editText: ''
        };
    },
    methods: {
        toggleMenu(id) {
            this.menuOpenFor = this.menuOpenFor === id ? null : id;
        },
        startEditing(habit) {
            this.editingId = habit.id;
            this.editText = habit.text;
            this.menuOpenFor = null;
        },
        saveEdit(id) {
            if (this.editingId === null) return;
            if (this.editText.trim()) {
                this.$emit('updateHabit', { id, text: this.editText.trim() });
            }
            this.cancelEdit();
        },
        cancelEdit() {
            this.editingId = null;
            this.editText = '';
        }
    }
};

const HomeView = {
    template: '#home-view-template',
    components: { 'add-habit-form': AddHabitForm, 'habit-list': HabitList },
    props: ['habits'],
    emits: ['addHabit', 'toggleCompleted', 'deleteHabit', 'updateHabit']
};

const HabitDetailView = {
    template: '#habit-detail-view-template',
    props: ['habits'],
    computed: {
        habit() {
            return this.habits.find(h => h.id === Number(this.$route.params.id));
        }
    }
};

const routes = [
    { path: '/', component: HomeView },
    { path: '/habit/:id', component: HabitDetailView, props: true }
];
const router = createRouter({ history: createWebHashHistory(), routes });

const app = createApp({
    data() { return { habits: [] }; },
    computed: {
        completedHabitsCount() {
            return this.habits.filter(habit => habit.completed).length;
        }
    },
    methods: {
        addHabit(text) {
            this.habits.unshift({ id: Date.now(), text, completed: false });
        },
        toggleCompleted(habitId) {
            const habit = this.habits.find(h => h.id === habitId);
            if (habit) habit.completed = !habit.completed;
        },
        deleteHabit(habitId) {
            this.habits = this.habits.filter(h => h.id !== habitId);
        },
        updateHabit({ id, text }) {
            const habit = this.habits.find(h => h.id === id);
            if (habit) habit.text = text;
        },
        saveHabitsToLocalStorage() {
            localStorage.setItem('vue-habits', JSON.stringify(this.habits));
        },
        loadHabitsFromLocalStorage() {
            const savedHabits = localStorage.getItem('vue-habits');
            if (savedHabits) this.habits = JSON.parse(savedHabits);
        }
    },
    watch: {
        habits: { handler() { this.saveHabitsToLocalStorage(); }, deep: true }
    },
    created() {
        this.loadHabitsFromLocalStorage();
    }
});

app.directive('focus', focusDirective);
app.component('header-summary', HeaderSummary);
app.use(router);
app.mount('#app');