import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.concurrent.locks.*;

public class Unit04Example2 {
    public static void main(String[] args) throws Exception {
        ReentrantReadWriteLock rw = new ReentrantReadWriteLock();
        List<String> items = new ArrayList<>();
        rw.writeLock().lock();
        try { items.add("book"); }
        finally { rw.writeLock().unlock(); }
        rw.readLock().lock();
        try { System.out.println(List.copyOf(items)); }
        finally { rw.readLock().unlock(); }
    }
}
