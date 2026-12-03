/* Predicted In-Class Test 2026 (model paper) + paper definitions for the exam screen */
window.CP = window.CP || {};
CP.questions = CP.questions || [];

const PP_SRC = 'Predicted paper 2026';
CP.questions.push(
{ id:'pp-1', topic:'hazards', kind:'theory', marks:10, source:PP_SRC,
  q:`Explain each of the following concurrency concepts. Give a short Java-related example for each. (2 marks each)<br>(a) Daemon thread (b) Critical section (c) Livelock (d) Memory visibility (e) Reentrancy`,
  answer:`<p><b>(a) Daemon thread</b> – a low-priority background service thread; the JVM exits when only daemon threads remain and does not wait for them. [[setDaemon(true)]] before [[start()]]. Example: garbage collector, auto-save.</p>
<p><b>(b) Critical section</b> – code that accesses shared data and must not be executed by more than one thread at a time. Example: [[balance -= amount]] in withdraw(), protected by synchronized.</p>
<p><b>(c) Livelock</b> – threads are not blocked but keep reacting to each other and make no progress. Example: two threads using tryLock() that back off and retry in lock-step; fix with random back-off.</p>
<p><b>(d) Memory visibility</b> – the guarantee that a value written by one thread is seen by others instead of a stale cached copy. Example: [[volatile boolean running]], or synchronized (happens-before).</p>
<p><b>(e) Reentrancy</b> – a thread holding a lock can acquire it again without blocking itself (hold count). Example: a synchronized method calling another synchronized method of the same object; ReentrantLock.</p>`,
  points:['Daemon: background, JVM does not wait','Daemon: setDaemon before start / example','Critical section: shared data, one thread at a time','Critical section: example','Livelock: active but no progress','Livelock: example / fix','Visibility: other threads see the latest value (not stale cache)','Visibility: volatile / synchronized example','Reentrancy: same thread re-acquires its lock','Reentrancy: example']},

{ id:'pp-2', topic:'lifecycle', kind:'theory', marks:10, source:PP_SRC,
  q:`Study the program below.<pre>public class StateDemo {
    static final Object lock = new Object();
    public static void main(String[] args) throws InterruptedException {
        Thread worker = new Thread(() -> {
            try {
                Thread.sleep(500);                 // point B
                synchronized (lock) {              // point C
                    lock.wait();                   // point D
                }
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        }, "Worker");
        System.out.println(worker.getState());     // point A
        worker.start();
        synchronized (lock) {
            Thread.sleep(1000);
            System.out.println(worker.getState()); // point E
        }
        Thread.sleep(100);
        System.out.println(worker.getState());     // point F
        synchronized (lock) { lock.notify(); }
        worker.join();
        System.out.println(worker.getState());     // point G
    }
}</pre>(a) State the thread state of worker printed at points A, E, F and G, and the state while executing point B. Justify each. [6 marks]<br>(b) Explain two differences between Thread.sleep() and Object.wait(), referring to what happens to the lock in the program. [4 marks]`,
  answer:`<p><b>(a)</b> A = <b>NEW</b> (not started). B = <b>TIMED_WAITING</b> (sleep with a time limit). E = <b>BLOCKED</b> (after 500 ms the worker tries to enter synchronized(lock) but main holds it for 1000 ms). F = <b>WAITING</b> (main released the lock; worker entered and called wait() with no timeout). G = <b>TERMINATED</b> (after notify the worker re-acquired the lock, finished run(), join returned).</p>
<p><b>(b)</b> wait() <b>releases</b> the lock – that is why main can enter its second synchronized block to call notify(); sleep() <b>keeps</b> all locks – main sleeps 1000 ms holding the lock so the worker stays BLOCKED. wait() must be called while holding the object’s lock (else IllegalMonitorStateException); sleep() anywhere. wait() is an Object instance method woken by notify/notifyAll/timeout/interrupt; sleep() is a static Thread method that ends after the time.</p>`,
  points:['A = NEW','B = TIMED_WAITING','E = BLOCKED with reason','F = WAITING with reason','G = TERMINATED','Justifications clear','wait releases lock / sleep keeps it (linked to the program)','Second difference (must hold lock / Object vs Thread / how woken)']},

{ id:'pp-3', topic:'sem', kind:'theory', marks:10, source:PP_SRC,
  q:`(a) Explain two differences between a binary semaphore and a mutex lock such as ReentrantLock. [4 marks]<br>(b) A student implemented a bounded buffer (capacity 5) with three semaphores. Under load the program sometimes freezes.<pre>Semaphore empty = new Semaphore(5);
Semaphore full  = new Semaphore(0);
Semaphore mutex = new Semaphore(1);

public void produce(int item) throws InterruptedException {
    mutex.acquire();
    empty.acquire();
    buffer.add(item);
    mutex.release();
    full.release();
}

public int consume() throws InterruptedException {
    full.acquire();
    mutex.acquire();
    int item = buffer.poll();
    mutex.release();
    empty.release();
    return item;
}</pre>Identify the fault, describe the exact sequence of events that leads to the freeze, name the liveness problem, and rewrite produce() correctly. [6 marks]`,
  answer:`<p><b>(a)</b> Ownership: a mutex is owned – only the locking thread may unlock; a semaphore has no owner – any thread can release (useful for signalling). Reentrancy: ReentrantLock lets the owner lock again; a binary semaphore blocks a thread that acquires twice. (Also: semaphore fairness / tryAcquire timeout; a semaphore can count.)</p>
<p><b>(b)</b> produce() acquires <b>mutex before empty</b>. When the buffer is full (empty = 0) a producer takes mutex then blocks on empty.acquire() while holding mutex; a consumer passes full.acquire() but blocks on mutex.acquire(); nobody can free a slot → <b>deadlock</b> (hold-and-wait + circular wait). Fix: acquire the counting semaphore first.</p>`,
  code:`public void produce(int item) throws InterruptedException {
    empty.acquire();          // 1. wait for a free slot
    mutex.acquire();          // 2. then enter the critical section
    try {
        buffer.add(item);
    } finally {
        mutex.release();
    }
    full.release();           // 3. signal one more item
}`,
  points:['Ownership difference','Reentrancy (or other valid) difference','Fault: mutex acquired before empty','Sequence: producer holds mutex blocked on empty; consumer blocked on mutex','Named deadlock (hold and wait / circular wait)','Correct rewrite: empty then mutex, release mutex, full.release']},

{ id:'pp-4', topic:'custompool', kind:'theory', marks:10, source:PP_SRC,
  q:`A delivery company processes parcel labels with this pool:<pre>ThreadPoolExecutor pool = new ThreadPoolExecutor(
        2, 4, 30, TimeUnit.SECONDS,
        new ArrayBlockingQueue<>(2),
        new ThreadPoolExecutor.CallerRunsPolicy());

for (int i = 1; i <= 8; i++) {
    pool.execute(new LabelTask(i));   // each task takes about 3 seconds
}</pre>(a) Explain the meaning of the first five constructor arguments. [4 marks]<br>(b) The eight tasks are submitted at almost the same moment. For each of tasks 1 to 7, state whether it runs on a new core thread, waits in the queue, runs on a new extra thread, or is handled by the rejection policy – and which thread finally runs it. Explain why task 7 is treated the way it is. [6 marks]`,
  answer:`<p><b>(a)</b> 2 = corePoolSize (threads kept alive even when idle); 4 = maximumPoolSize (most threads, used only when the queue is full); 30 SECONDS = keepAliveTime + unit (how long extra threads may idle before ending); ArrayBlockingQueue(2) = bounded work queue of 2 waiting tasks.</p>
<p><b>(b)</b> T1, T2 → new core threads 1–2. T3, T4 → queue (now full), later run by a pool thread. T5, T6 → queue full and threads &lt; max → new extra threads 3–4 run them immediately (before T3/T4). T7 → queue full and 4 threads = max → rejected → <b>CallerRunsPolicy</b>: <b>main</b> runs it. Capacity = max + queue = 6. Main is busy ~3 s so it cannot submit T8 (backpressure); by then pool threads have taken T3/T4, so T8 is accepted.</p>`,
  points:['corePoolSize','maximumPoolSize','keepAliveTime + unit','workQueue bounded 2','T1–T2 core threads','T3–T4 queued','T5–T6 extra threads (run before queued tasks)','T7 rejected → CallerRuns → main','Capacity 4 + 2 = 6 explanation / backpressure']},

{ id:'pp-5', topic:'callable', kind:'code', marks:15, source:PP_SRC,
  q:`A courier service must calculate the shipping cost of many parcels. Each calculation is independent and returns a value.<br>(a) Explain why Runnable is not suitable and how Callable and Future solve the problem. Describe three methods of Future. [5 marks]<br>(b) Write a Java program that: defines Parcel (parcelId, weightKg double, zone int 1–3); defines ShippingCostTask implements Callable&lt;Double&gt; where cost = weightKg × rate (zone 1 = 250, zone 2 = 400, zone 3 = 600 rupees per kg); in main creates 6 parcels, submits one task per parcel to a fixed pool of 3 threads, keeps the Futures in a List, prints each cost and the total; handles exceptions and shuts the pool down. [7 marks]<br>(c) The company asks three insurance providers for a quote and only needs the first answer. Which ExecutorService method should be used and how does it differ from invokeAll()? [3 marks]`,
  answer:`<p><b>(a)</b> Runnable.run() returns void and cannot throw checked exceptions. Callable&lt;V&gt;.call() returns V and may throw. Submitting a Callable returns a Future&lt;V&gt; immediately: get() blocks until ready; get(timeout, unit) → TimeoutException; isDone(); cancel(); isCancelled().</p><p><b>(c)</b> invokeAny(tasks) returns the result of the first task that completes successfully and cancels the rest; invokeAll waits for all and returns List&lt;Future&gt; (as slow as the slowest).</p>`,
  code:`import java.util.*;
import java.util.concurrent.*;

class Parcel {
    private final String parcelId;
    private final double weightKg;
    private final int zone;
    Parcel(String parcelId, double weightKg, int zone) {
        this.parcelId = parcelId; this.weightKg = weightKg; this.zone = zone;
    }
    String getParcelId() { return parcelId; }
    double getWeightKg() { return weightKg; }
    int getZone() { return zone; }
}

class ShippingCostTask implements Callable<Double> {
    private final Parcel parcel;
    ShippingCostTask(Parcel parcel) { this.parcel = parcel; }

    @Override
    public Double call() throws Exception {
        double rate;
        switch (parcel.getZone()) {
            case 1: rate = 250; break;
            case 2: rate = 400; break;
            case 3: rate = 600; break;
            default: throw new IllegalArgumentException("Bad zone for " + parcel.getParcelId());
        }
        return parcel.getWeightKg() * rate;
    }
}

public class ShippingMain {
    public static void main(String[] args) throws InterruptedException {
        List<Parcel> parcels = List.of(
            new Parcel("P1", 2.0, 1), new Parcel("P2", 1.5, 2), new Parcel("P3", 4.0, 3),
            new Parcel("P4", 0.5, 1), new Parcel("P5", 3.0, 2), new Parcel("P6", 2.5, 3));
        ExecutorService pool = Executors.newFixedThreadPool(3);
        List<Future<Double>> futures = new ArrayList<>();
        for (Parcel p : parcels) futures.add(pool.submit(new ShippingCostTask(p)));   // submit all first

        double total = 0;
        for (int i = 0; i < futures.size(); i++) {
            try {
                double cost = futures.get(i).get();
                total += cost;
                System.out.printf("%s: Rs. %.2f%n", parcels.get(i).getParcelId(), cost);
            } catch (ExecutionException e) {
                System.out.println(parcels.get(i).getParcelId() + " failed: " + e.getCause().getMessage());
            }
        }
        System.out.printf("Total: Rs. %.2f%n", total);
        pool.shutdown();
        if (!pool.awaitTermination(5, TimeUnit.SECONDS)) pool.shutdownNow();
    }
}`,
  points:['Runnable returns void / no checked exceptions','Callable returns value, may throw','Future returned immediately; three methods','Parcel class','Callable<Double> with zone rates','Fixed pool of 3','All tasks submitted first, Futures in a List','get() loop, prints and totals','ExecutionException/InterruptedException handled','shutdown (+ awaitTermination)','invokeAny returns first success, cancels rest','invokeAll waits for all, List<Future>']},

{ id:'pp-6', topic:'locks', kind:'code', marks:15, source:PP_SRC,
  q:`An office has one shared printer queue that holds at most 4 print jobs. Two staff threads (Staff-1, Staff-2) each submit 3 jobs. One Printer thread prints jobs one at a time (500 ms each). Staff must wait when the queue is full; the printer must wait when it is empty.<br>(a) Explain why two Condition objects are a better choice than a single synchronized monitor with notifyAll(). [3 marks]<br>(b) Write PrintQueue using ReentrantLock and two Conditions (notFull, notEmpty), with addJob(String job) and String takeJob(). Do not use synchronized, wait() or notify(). [8 marks]<br>(c) Write Staff, Printer and Main so all three threads run concurrently and main waits for the staff threads. [4 marks]`,
  answer:`<p><b>(a)</b> With synchronized there is one wait set: notifyAll wakes every waiter, including those that cannot proceed (wasted wake-ups); notify could wake the wrong kind (staff wakes staff) and the printer may never wake. With two Conditions staff await notFull and the printer awaits notEmpty, so signal() wakes exactly the right kind; ReentrantLock also offers fairness and tryLock.</p>`,
  code:`import java.util.*;
import java.util.concurrent.locks.*;

class PrintQueue {
    private final Queue<String> jobs = new LinkedList<>();
    private final int CAPACITY = 4;
    private final Lock lock = new ReentrantLock(true);
    private final Condition notFull = lock.newCondition();
    private final Condition notEmpty = lock.newCondition();

    public void addJob(String job) throws InterruptedException {
        lock.lock();
        try {
            while (jobs.size() == CAPACITY) notFull.await();
            jobs.add(job);
            System.out.println(Thread.currentThread().getName() + " added " + job);
            notEmpty.signal();
        } finally {
            lock.unlock();
        }
    }

    public String takeJob() throws InterruptedException {
        lock.lock();
        try {
            while (jobs.isEmpty()) notEmpty.await();
            String job = jobs.poll();
            notFull.signal();
            return job;
        } finally {
            lock.unlock();
        }
    }
}

class Staff implements Runnable {
    private final PrintQueue queue;
    Staff(PrintQueue queue) { this.queue = queue; }
    public void run() {
        try {
            for (int i = 1; i <= 3; i++) queue.addJob(Thread.currentThread().getName() + "-doc" + i);
        } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    }
}

class Printer implements Runnable {
    private final PrintQueue queue;
    Printer(PrintQueue queue) { this.queue = queue; }
    public void run() {
        try {
            for (int i = 0; i < 6; i++) {
                System.out.println("Printing " + queue.takeJob());
                Thread.sleep(500);                     // outside the lock
            }
        } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    }
}

public class Main {
    public static void main(String[] args) throws InterruptedException {
        PrintQueue q = new PrintQueue();
        Thread s1 = new Thread(new Staff(q), "Staff-1");
        Thread s2 = new Thread(new Staff(q), "Staff-2");
        Thread p = new Thread(new Printer(q), "Printer");
        p.start(); s1.start(); s2.start();
        s1.join(); s2.join();
        p.join();
        System.out.println("All jobs printed");
    }
}`,
  points:['One wait set → wasted / wrong wake-ups','Separate conditions wake only the right kind','Queue with capacity 4','ReentrantLock + two newCondition()','lock() before try, unlock() in finally','addJob: while full notFull.await, add, notEmpty.signal','takeJob: while empty notEmpty.await, poll, notFull.signal','No synchronized/wait/notify','Staff Runnable adds 3 jobs','Printer Runnable takes 6, sleeps outside lock','Main shares one queue, starts 3 threads','join on staff threads']},

{ id:'pp-7', topic:'virtual', kind:'code', marks:15, source:PP_SRC,
  q:`A food-delivery app prepares each order in three kitchens (main dish, side dish, drink) at the same time. The rider may leave only when all three parts are ready.<br>(a) Compare platform threads and virtual threads, explaining carrier threads, unmounting and pinning, and one kind of task where virtual threads give no benefit. [5 marks]<br>(b) Write a program using a CountDownLatch and virtual threads: three kitchen tasks with different preparation times and a rider that waits at most 5 seconds, then prints “Order picked up” or “Order delayed”. The program must not exit before the output appears. [7 marks]<br>(c) The restaurant now repeats this every round, with kitchens waiting for each other before the next round, and sometimes a fourth kitchen joins mid-shift. Which synchronizers would you choose for (i) the repeated rounds and (ii) the kitchen that joins later? Justify. [3 marks]`,
  answer:`<p><b>(a)</b> Platform thread = 1:1 OS thread, ~1 MB stack, expensive, thousands at most. Virtual thread (Java 21) = lightweight, JVM-managed, millions possible, multiplexed onto a few <b>carrier</b> platform threads. When it blocks (I/O, sleep, lock wait) it <b>unmounts</b> – its stack goes to the heap and the carrier runs another. <b>Pinning</b>: blocking inside synchronized (Java 21) keeps the carrier – use ReentrantLock. No benefit for CPU-bound work. Always daemon; never pool.</p>
<p><b>(c)</b> (i) CyclicBarrier(3, action) – reusable each round, kitchens await each other; a latch is one-shot. (ii) Phaser – register() to join, arriveAndDeregister() to leave; a barrier’s party count is fixed.</p>`,
  code:`import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;

public class OrderApp {
    public static void main(String[] args) throws InterruptedException {
        CountDownLatch ready = new CountDownLatch(3);
        String[] parts = {"Main dish", "Side dish", "Drink"};
        long[] times = {1500, 800, 300};

        for (int i = 0; i < parts.length; i++) {
            String part = parts[i];
            long t = times[i];
            Thread.ofVirtual().name("Kitchen-" + (i + 1)).start(() -> {
                try {
                    Thread.sleep(t);
                    System.out.println(part + " ready");
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                } finally {
                    ready.countDown();
                }
            });
        }

        Thread rider = Thread.ofVirtual().name("Rider").start(() -> {
            try {
                boolean ok = ready.await(5, TimeUnit.SECONDS);
                System.out.println(ok ? "Order picked up" : "Order delayed");
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        });
        rider.join();   // virtual threads are daemon
    }
}`,
  points:['Platform 1:1 OS, heavy','Virtual lightweight on carriers','Unmounting on blocking','Pinning + ReentrantLock fix','No benefit for CPU-bound','CountDownLatch(3)','Three virtual kitchen threads, different times','countDown in finally','await(5, SECONDS) with boolean message','join so main does not exit','CyclicBarrier for repeated rounds (latch one-shot)','Phaser for dynamic parties']},

{ id:'pp-8', topic:'rw', kind:'code', marks:15, source:PP_SRC,
  q:`A university library catalogue is searched by many students at once but updated only by librarians when books are borrowed or returned.<br>(a) Describe the readers–writers problem in this context, including how starvation can arise under reader preference and under writer preference. [4 marks]<br>(b) Write LibraryCatalogue storing available copies per title in a Map&lt;String, Integer&gt;, with int search(String title) (many at once), boolean borrow(String title) (decrement only if available) and void returnBook(String title). Use ReentrantReadWriteLock (fair) and release locks correctly. Count total searches with an AtomicInteger. Include main with 3 student threads and 2 librarian threads. [8 marks]<br>(c) Why AtomicInteger for the search counter instead of an int incremented inside the read lock? When would a ConcurrentHashMap alone be enough? [3 marks]`,
  answer:`<p><b>(a)</b> Students = readers: many may search together because reading changes nothing. Librarians = writers: need exclusive access – no readers (half-updated counts) and no other writers (lost updates). Reader preference: a stream of students keeps the read count above zero so librarians starve. Writer preference: once a librarian waits, no new readers start, so students can starve. A fair (FIFO) lock prevents both.</p>
<p><b>(c)</b> Many students hold the read lock simultaneously, so int++ inside it is still a race; AtomicInteger.incrementAndGet() is an atomic CAS update. ConcurrentHashMap alone suffices when each operation touches one entry and is one atomic call (e.g. computeIfPresent to decrement); the RW lock is needed when several values must stay consistent or a stable snapshot is needed.</p>`,
  code:`import java.util.*;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.locks.ReentrantReadWriteLock;

class LibraryCatalogue {
    private final Map<String, Integer> copies = new HashMap<>();
    private final ReentrantReadWriteLock rw = new ReentrantReadWriteLock(true);
    private final AtomicInteger searches = new AtomicInteger(0);

    LibraryCatalogue() { copies.put("Java Concurrency in Practice", 2); }

    public int search(String title) {
        rw.readLock().lock();
        try {
            searches.incrementAndGet();
            return copies.getOrDefault(title, 0);
        } finally {
            rw.readLock().unlock();
        }
    }

    public boolean borrow(String title) {
        rw.writeLock().lock();
        try {
            int n = copies.getOrDefault(title, 0);
            if (n > 0) { copies.put(title, n - 1); return true; }
            return false;
        } finally {
            rw.writeLock().unlock();
        }
    }

    public void returnBook(String title) {
        rw.writeLock().lock();
        try {
            copies.merge(title, 1, Integer::sum);
        } finally {
            rw.writeLock().unlock();
        }
    }

    public int getSearchCount() { return searches.get(); }
}

public class LibraryMain {
    public static void main(String[] args) throws InterruptedException {
        LibraryCatalogue cat = new LibraryCatalogue();
        String t = "Java Concurrency in Practice";
        Thread[] all = new Thread[5];
        for (int i = 0; i < 3; i++)
            all[i] = new Thread(() -> { for (int k = 0; k < 3; k++) cat.search(t); }, "Student-" + (i + 1));
        all[3] = new Thread(() -> { cat.borrow(t); cat.borrow(t); cat.borrow(t); }, "Librarian-1");
        all[4] = new Thread(() -> cat.returnBook(t), "Librarian-2");
        for (Thread th : all) th.start();
        for (Thread th : all) th.join();
        System.out.println("Total searches: " + cat.getSearchCount());   // 9
    }
}`,
  points:['Readers search concurrently','Writers need exclusive access (why)','Reader preference starves writers','Writer preference starves readers / fair fixes','ReentrantReadWriteLock(true)','search uses read lock, unlock in finally','borrow/returnBook use write lock, unlock in finally','borrow checks count > 0','AtomicInteger incrementAndGet','main: 3 students + 2 librarians started and joined','int++ under shared read lock is a race','When ConcurrentHashMap alone suffices']}
);

/* Papers for the exam screen. Each item = one "Question" made of one or more bank questions. */
CP.papers = [
  { id:'pred2026', title:'Predicted In-Class Test 2026 (model paper)', minutes:120,
    note:'Eight questions in the 2023-24 format, pitched harder. Section A: Questions 1–4 (10 marks each). Section B: Questions 5–8 (15 marks each).',
    items:[['pp-1'],['pp-2'],['pp-3'],['pp-4'],['pp-5'],['pp-6'],['pp-7'],['pp-8']] },
  { id:'mock2324', title:'In-Class Test 2023-24 (mock, FSP parts removed)', minutes:120,
    note:'The real 2023-24 paper without the excluded FSP parts.',
    items:[['q-defs'],['q-runnable-vs-thread','q-run-vs-start'],['q-monitor','q-sem-ops'],['q-sync-explain'],['q-priority-daemon-group'],['q-rw-problem','q-wait-notify'],['c-webserver']] },
  { id:'fw7', title:'Formative Assessment – Week 7', minutes:15,
    note:'One question, 15 minutes, automatic submission – like the real formative.',
    items:[['q-thread-per-task','q-fixed-vs-cached']] },
  { id:'random', title:'Random paper from the question bank', minutes:120, random:true,
    note:'A new mix every time: four shorter theory questions, one long theory question and three programs.' }
];
