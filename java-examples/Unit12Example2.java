import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.concurrent.locks.*;

public class Unit12Example2 {
    public static void main(String[] args) throws Exception {
        Set<String> set = ConcurrentHashMap.newKeySet();
        System.out.println(set.add("blue"));
        System.out.println(set.add("blue"));
        ConcurrentHashMap<String, String> map = new ConcurrentHashMap<>();
        System.out.println(map.putIfAbsent("k", "one"));
        System.out.println(map.putIfAbsent("k", "two"));
        System.out.println(map.get("k"));
    }
}
