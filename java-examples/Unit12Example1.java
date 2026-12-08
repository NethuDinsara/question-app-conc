import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.concurrent.locks.*;

public class Unit12Example1 {
    public static void main(String[] args) throws Exception {
        ConcurrentHashMap<String, Integer> counts = new ConcurrentHashMap<>();
        counts.merge("tea", 1, Integer::sum);
        counts.merge("tea", 1, Integer::sum);
        System.out.println(counts.get("tea"));
        CopyOnWriteArrayList<String> names = new CopyOnWriteArrayList<>();
        names.add("Ana");
        Iterator<String> it = names.iterator();
        names.add("Ben");
        while (it.hasNext()) System.out.println(it.next());
    }
}
